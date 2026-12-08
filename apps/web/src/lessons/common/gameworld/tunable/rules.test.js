// « Le monde réglable » — the frame's pure rules: battery, stars, ghost, the one-launch test, the road and its replay,
// the map, the instruments, the save round trip, what counts as evidence; the scene registry and the road's check.
import { describe, it, expect } from 'vitest';
import {
  booksBefore,
  fitOf,
  batteryOf,
  better,
  countsHere,
  doneAll,
  fromSave,
  ghostOutcome,
  instrumentsAt,
  keysEverOf,
  mapOf,
  nextOf,
  openOf,
  spend,
  starsOf,
  startOf,
  toSave,
  unguessable,
} from './rules';
import { checkRoad } from './lesson';
import { mountScene, registerScene, sceneKinds } from './scenes';

const PLACES = [
  { id: 'a', name: 'A', key: { id: 'k1' }, earns: ['roll'], scene: { kind: 'flow' } },
  { id: 'b', name: 'B', earns: ['neon'], scene: { kind: 'flow' } },
  { id: 'c', name: 'C', key: { id: 'k2' }, earns: ['tag'], scene: { kind: 'flow' } },
  { id: 'd', name: 'D', rounds: [() => null] },
];

describe('the battery', () => {
  it('a few launches; an empty battery is recharged by Zéro and never blocks', () => {
    let b = batteryOf(2);
    expect(b).toEqual({ cells: 2, left: 2 });
    let r = spend(b);
    expect(r).toEqual({ battery: { cells: 2, left: 1 }, recharged: false });
    r = spend(r.battery);
    expect(r.battery.left).toBe(0);
    r = spend(r.battery);
    expect(r).toEqual({ battery: { cells: 2, left: 1 }, recharged: true });
    b = batteryOf(1);
    expect(spend(spend(b).battery)).toEqual({ battery: { cells: 1, left: 0 }, recharged: true });
    expect(() => batteryOf(0)).toThrow();
    expect(() => batteryOf(9)).toThrow();
  });
});

describe('the stars', () => {
  it('from the misses, one less per recharge, never under one', () => {
    expect(starsOf({})).toBe(3);
    expect(starsOf({ miss: 1 })).toBe(2);
    expect(starsOf({ miss: 2 })).toBe(2);
    expect(starsOf({ miss: 3 })).toBe(1);
    expect(starsOf({ miss: 0, recharges: 1 })).toBe(2);
    expect(starsOf({ miss: 5, recharges: 4 })).toBe(1);
  });
  it('a replay never lowers the stars of a place', () => {
    expect(better({ a: 3 }, 'a', 1)).toEqual({ a: 3 });
    expect(better({ a: 1 }, 'a', 2)).toEqual({ a: 2 });
    expect(better({}, 'b', 2)).toEqual({ b: 2 });
  });
});

describe('the ghost', () => {
  it('the first stage where his announcement and the run part — or none', () => {
    expect(ghostOutcome([3, 12, 15], [3, 12, 15])).toEqual({ same: true, part: -1 });
    expect(ghostOutcome([3, 12, 16], [3, 12, 15])).toEqual({ same: false, part: 2 });
    expect(ghostOutcome([3, null, 16], [3, 12, 15])).toEqual({ same: false, part: 2 });
    expect(ghostOutcome([3, 7, 10], [3, 12, 15])).toEqual({ same: false, part: 1 });
    expect(ghostOutcome([null, null, 15], [3, 12, 15])).toEqual({ same: true, part: -1 });
    expect(() => ghostOutcome([1, 2], [1, 2, 3])).toThrow();
  });
});

describe('the one-launch goal', () => {
  it('cannot be won by guessing: far from the small numbers, not a nice value, not already seen', () => {
    expect(unguessable(151)).toBe(true);
    expect(unguessable(150)).toBe(false);
    expect(unguessable(47)).toBe(false);
    expect(unguessable(47, { min: 12 })).toBe(true);
    expect(unguessable(19, { min: 12 })).toBe(true);
    expect(unguessable(20, { min: 12 })).toBe(false);
    expect(unguessable(119, { seen: [119] })).toBe(false);
    expect(unguessable(57.5)).toBe(true);
    expect(unguessable(70)).toBe(false);
    expect(unguessable(NaN)).toBe(false);
  });
});

describe('the road', () => {
  it('starts at the first place not done; the next place is always the one after — a replay goes on from there', () => {
    const done = doneAll(PLACES, { a: 2, b: 1 });
    expect(done).toEqual([true, true, false, false]);
    expect(startOf(done)).toBe(2);
    expect(startOf([true, true, true, true])).toBe(-1);
    // going back to place 0 replays 1, 2, 3 in order, even if 1 is done
    expect(nextOf(0, 4)).toBe(1);
    expect(nextOf(1, 4)).toBe(2);
    expect(nextOf(3, 4)).toBe(-1);
  });
  it('the map: the places done and the next one open, the rest shut; all of them in a preview', () => {
    expect(openOf([true, false, false])).toEqual([true, true, false]);
    expect(openOf([true, false, false], true)).toEqual([true, true, true]);
    const map = mapOf({ places: PLACES, stars: { a: 3 }, here: 0 });
    expect(map.map((s) => s.state)).toEqual(['done', 'next', 'shut', 'shut']);
    expect(map.map((s) => s.open)).toEqual([true, true, false, false]);
    expect(map[0]).toMatchObject({ id: 'a', stars: 3, here: true, key: true });
    expect(map[1].here).toBe(false);
    // a teacher's preview: every place open and drawn so, none done (owner, 2026-12-08)
    const seen = mapOf({ places: PLACES, stars: {}, here: 0, preview: true });
    expect(seen.map((s) => s.state)).toEqual(['next', 'open', 'open', 'open']);
    expect(seen.every((s) => s.open)).toBe(true);
  });
  it('the instruments: earned place after place, kept to the end', () => {
    expect(instrumentsAt(PLACES, 0)).toEqual(['roll']);
    expect(instrumentsAt(PLACES, 1)).toEqual(['roll', 'neon']);
    expect(instrumentsAt(PLACES, 3)).toEqual(['roll', 'neon', 'tag']);
    expect(instrumentsAt(PLACES, -1)).toEqual(['roll']);
  });
});

describe('the save', () => {
  it('round trip: what is written is read back', () => {
    const road = { stars: { a: 3, b: 2 }, wallet: 4 };
    const save = toSave(road, PLACES);
    expect(save).toEqual({
      v: 1,
      stage: 2,
      keys: ['k1'],
      keysEver: ['k1'],
      finished: false,
      road: { v: 1, stars: { a: 3, b: 2 }, wallet: 4 },
    });
    expect(fromSave(save, PLACES)).toEqual(road);
    const all = toSave({ stars: { a: 1, b: 1, c: 1, d: 1 }, wallet: 0 }, PLACES);
    expect(all.finished).toBe(true);
    expect(all.keys).toEqual(['k1', 'k2']);
  });
  it('« Recommencer la leçon » clears the road, never the keys ever earned', () => {
    const before = toSave({ stars: { a: 3, b: 2, c: 1 }, wallet: 2 }, PLACES);
    const after = toSave({ stars: {}, wallet: 0 }, PLACES, keysEverOf(before, PLACES));
    expect(after.keys).toEqual([]);
    expect(after.keysEver).toEqual(['k1', 'k2']);
    expect(after.stage).toBe(0);
  });
  it('reads nothing from another version, a stranger place or a bad number', () => {
    expect(fromSave(null, PLACES)).toEqual({ stars: {}, wallet: 0 });
    expect(fromSave({ v: 2, road: { v: 1, stars: { a: 3 } } }, PLACES)).toEqual({ stars: {}, wallet: 0 });
    expect(fromSave({ v: 1, yard: { v: 1 } }, PLACES)).toEqual({ stars: {}, wallet: 0 });
    expect(fromSave({ v: 1, road: { v: 1, stars: { a: 3, z: 2, b: 7, c: 1.5 }, wallet: -1 } }, PLACES)).toEqual({
      stars: { a: 3 },
      wallet: 0,
    });
  });
});

describe('what counts as evidence', () => {
  it('a first try only, never a demo, a preview or a replay', () => {
    expect(countsHere({ first: true, solved: false, preview: false, replay: false })).toBe(true);
    expect(countsHere({ first: false, solved: false, preview: false, replay: false })).toBe(false);
    expect(countsHere({ first: true, solved: true, preview: false, replay: false })).toBe(false);
    expect(countsHere({ first: true, solved: false, preview: true, replay: false })).toBe(false);
    expect(countsHere({ first: true, solved: false, preview: false, replay: true })).toBe(false);
  });
});

describe('the scene kinds and the road a lesson gives', () => {
  it('a kind is registered once and mounted by its name; an unknown kind throws', () => {
    const mount = () => ({ dispose() {} });
    registerScene('test-kind', mount);
    expect(sceneKinds()).toContain('test-kind');
    expect(mountScene('test-kind')).toBe(mount);
    expect(() => mountScene('nowhere')).toThrow();
  });
  it('checkRoad: places with their own ids, a scene OR rounds, each key won at one place', () => {
    expect(checkRoad({ places: PLACES }, ['k1', 'k2'])).toBeTruthy();
    expect(() => checkRoad({ places: PLACES }, ['k1', 'k2', 'k3'])).toThrow(/k3/);
    expect(() => checkRoad({ places: [...PLACES, { ...PLACES[1] }] }, ['k1', 'k2'])).toThrow(/own id/);
    expect(() => checkRoad({ places: [{ id: 'x', name: 'X' }] })).toThrow(/scene OR rounds/);
    expect(() => checkRoad({ places: [{ id: 'x', name: 'X', earns: ['radio'], rounds: [] }] })).toThrow(/radio/);
    expect(() => checkRoad({ places: [] })).toThrow();
  });
});

describe('booksBefore — one book per function, a replayed place tears off its rows', () => {
  const books = {
    cur: 'g',
    g: {
      name: 'g',
      at: 0,
      runs: [
        { x: 3, y: 15, at: 0 },
        { x: 2, y: 11, at: 2 },
      ],
      words: ['x'],
    },
    p: { name: 'p', at: 3, runs: [{ x: 4, y: 9, at: 3 }] },
  };
  it('keeps the rows made before the place, drops a book first met later', () => {
    const b = booksBefore(books, 2);
    expect(b.cur).toBe(null);
    expect(b.g.runs.map((r) => r.x)).toEqual([3]);
    expect(b.g.words).toBe(null);
    expect(b.p).toBeUndefined();
  });
  it('going back to the first place empties every book', () => {
    expect(Object.keys(booksBefore(books, 0))).toEqual(['cur']);
  });
});

describe('fitOf — full screen: scaled by the height, the stage as wide as the window, never under 1366', () => {
  it('a 1366×768 window is the reference', () => {
    expect(fitOf(1366, 768)).toEqual({ k: 1, W: 1366 });
  });
  it('a wider window gets a wider stage at the height scale', () => {
    const { k, W } = fitOf(1853, 928);
    expect(k).toBeCloseTo(928 / 768);
    expect(W).toBe(Math.round(1853 / (928 / 768)));
    expect(W).toBeGreaterThan(1366);
  });
  it('a narrow window scales by the width and keeps 1366', () => {
    expect(fitOf(1000, 768)).toEqual({ k: 1000 / 1366, W: 1366 });
  });
});
