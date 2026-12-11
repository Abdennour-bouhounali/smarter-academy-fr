// KIT2D — he comes back exactly where he left (resume.js): the pure parts. The tape itself is played in a real browser by
// `apps/web/e2e/resume.mjs`, and on every world's own stages by its walk with `E2E_RESUME=1` (e2e/lib/twin.mjs).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { seeded } from './resume';
import { createAnswerBook } from './testRun';
import { fromEntries, toEntries } from '../kit/saveSync';
import { whereOf } from './world2d';

describe('kit2d — the draws of a stage', () => {
  it('the same seed gives the same draws', () => {
    const [a, b, c] = [seeded(7), seeded(7), seeded(8)];
    const draws = Array.from({ length: 20 }, () => a());
    expect(Array.from({ length: 20 }, () => b())).toEqual(draws);
    expect(Array.from({ length: 20 }, () => c())).not.toEqual(draws);
    expect(draws.every((x) => x >= 0 && x < 1)).toBe(true);
  });
});

describe('kit2d — where he left, in the save', () => {
  it('reads an old save, a broken one and a good one', () => {
    const none = { here: null, tapes: {}, runs: {} };
    expect(whereOf(undefined)).toEqual(none);
    expect(whereOf({ here: 3, tapes: [1], run: 'x', runs: [2] })).toEqual(none);
    const good = {
      here: 'scie',
      tapes: { scie: { s: 1, b: {}, p: [], l: [] } },
      runs: { check: { id: 'check', i: 2, firsts: [true, false] } },
      aided: 'scie',
    };
    expect(whereOf(good)).toEqual(good);
    expect(whereOf({ ...good, tapes: { scie: { s: 'a' } } }).tapes).toEqual({});
  });
  it('one run per test: a save of before (one `run`) is read into its test, and never over another test’s', () => {
    const rush = { id: 'rush', i: 3, firsts: [false, true, true] };
    expect(whereOf({ here: 'rush', tapes: {}, run: rush }).runs).toEqual({ rush });
    const check = { id: 'check', i: 1, firsts: [true] };
    expect(whereOf({ here: 'check', tapes: {}, runs: { rush }, run: { ...check, i: 0 } }).runs).toEqual({
      rush,
      check: { ...check, i: 0 },
    });
    expect(whereOf({ runs: { rush }, run: { ...rush, i: 0 } }).runs).toEqual({ rush });
  });
  it('the platform’s stamp on a save (`at`, kit/saveSync.js) never falls on the world’s field (`where`)', () => {
    const where = { here: 'scie', tapes: { scie: { s: 1, b: {}, p: [], l: [] } }, runs: {} };
    const back = fromEntries(toEntries({ v: 1, k2: 1, where, at: 12345 }, 'a-world'), 'a-world');
    expect(back.at).toBe(12345);
    expect(whereOf(back.where)).toEqual(where);
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'world2d.js'), 'utf8');
    expect(source).toContain('where: whereOf(old?.where)');
    expect(source).not.toMatch(/\bS\.at\b/);
  });
  it('a test run goes on with his first tries: a question missed before he left stays missed', () => {
    const book = createAnswerBook([true, false]);
    expect(book.answer(1, true)).toMatchObject({ first: false, tries: 2 });
    expect(book.firsts).toEqual([true, false]);
    expect(book.answer(2, true)).toMatchObject({ first: true, rebound: true });
  });
});

describe('every flat world can be played back', () => {
  const here = join(dirname(fileURLToPath(import.meta.url)), '..');
  const filesOf = (dir) =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? filesOf(p) : /\.js$/.test(f) && !/\.test\.js$/.test(f) ? [p] : [];
    });
  const worlds = readdirSync(here).filter((d) => {
    try {
      return d !== 'kit2d' && filesOf(join(here, d)).some((f) => /mountWorld2d/.test(readFileSync(f, 'utf8')));
    } catch {
      return false;
    }
  });
  it('there are worlds to read', () => expect(worlds.length).toBeGreaterThan(10));
  it.each(worlds)('%s: its places keep no clock and no chance of their own', (w) => {
    const bad = filesOf(join(here, w, 'places')).flatMap((f) => {
      const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
      const own = code.match(/Math\.random|performance\.now|Date\.now|setTimeout|setInterval|requestAnimationFrame/g);
      return own ? [`${f.slice(here.length + 1)}: ${[...new Set(own)].join(', ')}`] : [];
    });
    expect(bad, 'use ctx.rand, ctx.now(), ctx.later or ctx.afterVoice (kit2d/resume.js)').toEqual([]);
  });
});
