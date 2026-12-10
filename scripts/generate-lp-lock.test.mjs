import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLock, guarded, render, retire, reused, violations } from './generate-lp-lock.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const entry = (...points) => ({ grade: '3e', points });

describe('generate-lp-lock', () => {
  it('lets a lesson that is not built be re-cut freely', () => {
    expect(violations({ a: entry('P un', 'P deux') }, { a: entry('P deux', 'P un') }, new Set())).toEqual([]);
    expect(violations({ a: entry('P un') }, {}, new Set())).toEqual([]);
  });

  it('accepts an appended point on a built lesson, refuses a move, a rewording, a removal', () => {
    const built = new Set(['a']);
    expect(violations({ a: entry('P un', 'P deux') }, { a: entry('P un', 'P deux', 'P trois') }, built)).toEqual([]);
    expect(violations({ a: entry('P un', 'P deux') }, { a: entry('P deux', 'P un') }, built)).toHaveLength(2);
    expect(violations({ a: entry('P un', 'P deux') }, { a: entry('P un', 'P 2') }, built)).toHaveLength(1);
    expect(violations({ a: entry('P un', 'P deux') }, { a: entry('P un') }, built)).toHaveLength(1);
    expect(violations({ a: entry('P un') }, {}, built)[0]).toMatch(/left the catalogue/);
  });

  it('refuses a locked lesson that left the catalogue, which the catalogue alone no longer calls built', () => {
    const previous = { kept: entry('P un'), gone: entry('P un') };
    const next = { kept: entry('P un') };
    const built = new Set(['kept']); // what buildLock() says once the lesson `gone` and its folder are deleted
    expect(violations(previous, next, guarded(previous, next, built))).toEqual([expect.stringMatching(/^gone: .*left the catalogue/)]);
    expect(violations(previous, next, guarded(previous, next, built, ['gone']))).toEqual([]);
    // a lesson still in the catalogue and not built stays free
    expect([...guarded({ free: entry('P un') }, { free: entry('P deux') }, new Set())]).toEqual([]);
  });

  it('retires a built lesson: its points stay on record, its code is never taken again', () => {
    const before = { old: entry('P zéro') };
    const after = retire({ a: entry('P un') }, before, ['a'], '2026-12-10');
    expect(after).toEqual({ old: entry('P zéro'), a: { ...entry('P un'), retiredOn: '2026-12-10' } });
    expect(() => retire({}, {}, ['b'], '2026-12-10')).toThrow(/not in the lock/);
    expect(reused(after, { b: entry('P un') })).toEqual([]);
    expect(reused(after, { a: entry('P un') })).toEqual(['a']);
  });

  it('wrote the lock that the catalogue gives today', () => {
    const { lessons } = buildLock();
    const text = readFileSync(join(ROOT, 'packages/core/curriculum/fr/learning_points.lock.json'), 'utf8');
    expect(text).toBe(render(lessons, JSON.parse(text).retired));
  });
});
