import { describe, expect, it } from 'vitest';
import { checkMystery, chosen, found, hisPath, needOf, testRun, typeN } from './mystery';

const spec = {
  kind: 'mystery',
  machine: { name: 'h', mods: 'times:6|plus:2', unitX: 'parties', unitY: '€' },
  goals: [{ kind: 'find', balls: [0, 1, 2, 3, 5, 10], tests: [4, 7, 9], battery: 6 }],
};

describe('the scene kind `mystery` (the hidden machine)', () => {
  const S = checkMystery(spec);
  it('his slots are applied in order; an empty slot changes nothing', () => {
    expect(
      hisPath(
        [
          { k: 'times', n: 6 },
          { k: 'plus', n: 2 },
        ],
        4,
      ),
    ).toEqual([4, 24, 26]);
    expect(hisPath([null, { k: 'plus', n: 2 }], 4)).toEqual([4, 4, 6]);
    expect(
      hisPath(
        [
          { k: 'plus', n: 2 },
          { k: 'times', n: 6 },
        ],
        4,
      ),
    ).toEqual([4, 6, 36]);
  });
  it('the test stops at the first ball that differs and carries HIS price only', () => {
    const run = testRun(
      S.machine.f,
      [
        { k: 'times', n: 5 },
        { k: 'plus', n: 2 },
      ],
      [4, 7, 9],
    );
    expect(run).toEqual([{ x: 4, his: 22, same: false }]);
    expect(Object.keys(run[0])).not.toContain('real');
    expect(
      testRun(
        S.machine.f,
        [
          { k: 'times', n: 6 },
          { k: 'plus', n: 2 },
        ],
        [4, 7, 9],
      ).every((r) => r.same),
    ).toBe(true);
  });
  it('the machine is found by the right build, never by a wrong order or an empty line', () => {
    const xs = [...spec.goals[0].balls, ...spec.goals[0].tests];
    expect(
      found(
        S.machine.f,
        [
          { k: 'times', n: 6 },
          { k: 'plus', n: 2 },
        ],
        xs,
      ),
    ).toBe(true);
    expect(
      found(
        S.machine.f,
        [
          { k: 'plus', n: 2 },
          { k: 'times', n: 6 },
        ],
        xs,
      ),
    ).toBe(false);
    expect(found(S.machine.f, [null, null], xs)).toBe(false);
  });
  it('a slot number is typed within 1–12', () => {
    expect(typeN(1, 2)).toBe(12);
    expect(typeN(6, 3)).toBe(3);
    expect(typeN(null, 0)).toBe(1);
  });
  it('refuses data it cannot play', () => {
    expect(() => checkMystery({ ...spec, goals: [{ ...spec.goals[0], tests: [2, 4] }] })).toThrow(/rack/);
    expect(() => checkMystery({ ...spec, machine: { ...spec.machine, mods: 'times:6' } })).toThrow(/two modules/);
  });
  it('he chooses the test balls: three must agree in one run, kept in the tray’s order', () => {
    const G = { tests: [4, 6, 7, 8, 9] };
    expect(needOf(G)).toBe(3);
    expect(needOf({ tests: [4, 7], need: 2 })).toBe(2);
    expect(chosen(G.tests, [9, 4])).toEqual([4, 9]);
    // ONE ball that agrees proves nothing: × 5 then + 6 gives 26 for 4 parties, like × 6 then + 2 — and differs on 7
    const f = (x) => 6 * x + 2;
    const decoy = [
      { k: 'times', n: 5 },
      { k: 'plus', n: 6 },
    ];
    expect(testRun(f, decoy, [4]).every((r) => r.same)).toBe(true);
    expect(testRun(f, decoy, [4, 7]).at(-1)).toEqual({ x: 7, his: 41, same: false });
    expect(() => checkMystery({ ...spec, goals: [{ ...spec.goals[0], need: 4 }] })).toThrow(/as many test balls/);
    expect(() => checkMystery({ ...spec, goals: [{ ...spec.goals[0], tests: [4, 7, 12] }] })).toThrow(/digit/);
  });
});
