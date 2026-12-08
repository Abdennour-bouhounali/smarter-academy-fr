import { describe, expect, it } from 'vitest';
import { checkNotate, dropIn, lineTex, pairOf, readLine } from './notate';

const spec = {
  kind: 'notate',
  machine: { name: 'g', mods: 'times:4|plus:3', unitX: 'menus', unitY: '€' },
  goals: [
    { kind: 'write', xs: [4, 7], battery: 4 },
    { kind: 'single', pairs: [{ x: 3, wrong: 18 }], battery: 3 },
    { kind: 'say', xs: [6, 8], spare: [9], need: 2, battery: 4 },
    { kind: 'once', pool: [26] },
  ],
};

describe('the scene kind `notate` (he writes the line)', () => {
  const S = checkNotate(spec);
  const f = S.machine.f;
  it('the line is right with what enters between the parentheses', () => {
    expect(readLine(f, { in: 'x', out: 'y' }, 4, 19)).toEqual({ inVal: 4, outVal: 19, real: 19, ok: true });
    // the wrong way round: the kiosk counts what HE put in — 19 menus, 79 € — never the answer
    expect(readLine(f, { in: 'y', out: 'x' }, 4, 19)).toEqual({ inVal: 19, outVal: 4, real: 79, ok: false });
    expect(readLine(f, { in: null, out: 'x' }, 4, 19).ok).toBe(false);
  });
  it('a number carried into a hole takes it; from the other hole, the two swap', () => {
    expect(dropIn({ in: null, out: null }, 'in', 'x')).toEqual({ in: 'x', out: null });
    expect(dropIn({ in: 'x', out: 'y' }, 'in', 'y')).toEqual({ in: 'y', out: 'x' });
    expect(dropIn({ in: 'x', out: null }, 'out', 'x')).toEqual({ in: null, out: 'x' });
  });
  it('a pair is the true receipt and a false one, in either order', () => {
    expect(pairOf(f, { x: 3, wrong: 18 }, false)).toEqual([
      { y: 15, real: true },
      { y: 18, real: false },
    ]);
    expect(pairOf(f, { x: 3, wrong: 18 }, true)[0]).toEqual({ y: 18, real: false });
  });
  it('writes the two forms of the line', () => {
    expect(lineTex('g', 'paren', 4, null)).toBe('g(4) = \\square');
    expect(lineTex('g', 'arrow', null, 19)).toBe('g : \\square \\longmapsto 19');
  });
  it('refuses a false receipt that is true', () => {
    expect(() =>
      checkNotate({ ...spec, goals: [{ kind: 'single', pairs: [{ x: 3, wrong: 15 }], battery: 3 }] }),
    ).toThrow(/true/);
  });
});
