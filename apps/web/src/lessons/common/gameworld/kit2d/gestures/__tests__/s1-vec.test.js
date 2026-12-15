// KIT2D GESTURES S1 — geom/vec.js: points, exact quarter turns, angles that count turns (GESTURE_LIBRARY_DESIGN.md §10.1).
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  EPS,
  add,
  angleOf,
  cosD,
  cross,
  dist,
  dot,
  eq,
  len,
  lerp,
  mul,
  named,
  norm,
  normAngle,
  perp,
  rot,
  sinD,
  sub,
  unwrap,
  wrap,
} from '../geom/vec';

describe('vec — the plain operations', () => {
  it('adds, subtracts, scales, measures', () => {
    expect(add([1, 2], [3, 4])).toEqual([4, 6]);
    expect(sub([1, 2], [3, 4])).toEqual([-2, -2]);
    expect(mul([1, -2], 3)).toEqual([3, -6]);
    expect(dot([1, 2], [3, 4])).toBe(11);
    expect(cross([1, 0], [0, 1])).toBe(1);
    expect(len([3, 4])).toBe(5);
    expect(dist([1, 1], [4, 5])).toBe(5);
    expect(norm([0, 5])).toEqual([0, 1]);
    expect(norm([0, 0])).toEqual([0, 0]);
    expect(perp([1, 0])).toEqual([-0, 1]);
    expect(lerp([0, 0], [10, 20], 0.25)).toEqual([2.5, 5]);
  });
  it('eq and named: a result within EPS IS the named point', () => {
    expect(eq([1, 1], [1 + 1e-12, 1])).toBe(true);
    expect(eq(0.1 + 0.2, 0.3)).toBe(true);
    expect(eq([1, 1], [1 + 1e-6, 1])).toBe(false);
    const A = [3, 4];
    expect(named([3 + 1e-12, 4 - 1e-12], [[0, 0], A])).toBe(A);
    expect(named([3.1, 4], [A])).toEqual([3.1, 4]);
    expect(EPS).toBe(1e-9);
  });
});

describe('vec — quarter turns without cos / sin', () => {
  it('cosD / sinD are exact on the axes and the multiples of 30°', () => {
    expect([0, 90, 180, 270, 360, -90].map(cosD)).toEqual([1, 0, -1, 0, 1, 0]);
    expect([0, 90, 180, 270, 360, -90].map(sinD)).toEqual([0, 1, 0, -1, 0, -1]);
    expect(cosD(60)).toBe(0.5);
    expect(sinD(30)).toBe(0.5);
    expect(sinD(150)).toBe(0.5);
    expect(cosD(120)).toBe(-0.5);
    expect(cosD(240)).toBe(-0.5);
    expect(sinD(210)).toBe(-0.5);
    expect(cosD(45)).toBeCloseTo(Math.SQRT1_2, 15);
  });
  it('rot by 90° is exact (no 6e-17), about a centre', () => {
    expect(rot([10, 0], 90)).toEqual([0, 10]);
    expect(rot([3, 7], 180, [1, 1])).toEqual([-1, -5]);
    expect(rot([3, 7], 270, [1, 1])).toEqual([7, -1]);
    expect(rot([3, 7], 360 * 5 + 90, [1, 1])).toEqual(rot([3, 7], 90, [1, 1]));
    const r = rot([2, 0], 60);
    expect(r[0]).toBe(1);
  });
});

describe('vec — angles', () => {
  it('angleOf is exact on the axes and the diagonals, in (−180, 180]', () => {
    expect(angleOf([1, 0])).toBe(0);
    expect(angleOf([0, 1])).toBe(90);
    expect(angleOf([-1, 0])).toBe(180);
    expect(angleOf([0, -1])).toBe(-90);
    expect(angleOf([-2, -2])).toBe(-135);
    expect(angleOf([5, 5], [3, 3])).toBe(45);
    expect(angleOf([1, Math.sqrt(3)])).toBeCloseTo(60, 12);
  });
  it('normAngle and wrap', () => {
    expect(normAngle(190)).toBe(-170);
    expect(normAngle(-180)).toBe(180);
    expect(normAngle(540)).toBe(180);
    expect(normAngle(-360)).toBe(0);
    expect(wrap(360, [0, 360])).toBe(0);
    expect(wrap(-30, [0, 360])).toBe(330);
    expect(wrap(13, [1, 13])).toBe(1);
    expect(wrap(725, [0, 360])).toBe(5);
  });
  it('unwrap across ±180: continuous, keeps the sense', () => {
    expect(unwrap(179, -179)).toBe(181);
    expect(unwrap(-179, 179)).toBe(-181);
    expect(unwrap(10, 20)).toBe(20);
    expect(unwrap(undefined, 33)).toBe(33);
  });
  it('unwrap counts many turns', () => {
    let a = 0;
    for (let k = 1; k <= 3 * 36; k += 1) a = unwrap(a, normAngle(k * 10));
    expect(a).toBe(1080);
    for (let k = 1; k <= 5 * 36; k += 1) a = unwrap(a, normAngle(1080 - k * 10));
    expect(a).toBe(-720);
  });
  it('unwrap on a clock of 12: 12 → 1 is 13, 1 → 12 is 0', () => {
    expect(unwrap(12, 1, 12)).toBe(13);
    expect(unwrap(1, 12, 12)).toBe(0);
    expect(unwrap(23, 1, 12)).toBe(25);
  });
});

describe('geom — pure: no clock, no chance', () => {
  const here = join(dirname(fileURLToPath(import.meta.url)), '..', 'geom');
  const files = readdirSync(here).filter((f) => f.endsWith('.js'));
  it('there are files to read', () => expect(files.length).toBeGreaterThanOrEqual(8));
  it.each(files)('%s keeps no clock, no chance, no DOM, no event', (f) => {
    const code = readFileSync(join(here, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
    const bad = code.match(
      /Math\.random|performance\.now|Date\.now|new Date|setTimeout|setInterval|requestAnimationFrame|document\.|window\.|dispatchEvent|\.click\(/g,
    );
    expect(bad).toBeNull();
  });
});
