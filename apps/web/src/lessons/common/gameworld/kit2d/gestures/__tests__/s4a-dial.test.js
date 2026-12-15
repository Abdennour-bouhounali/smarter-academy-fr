// KIT2D GESTURES S4a — core/dial.js: the shared value (§5.3, §10.1 dial.test).
import { describe, expect, it } from 'vitest';
import { dial } from '../core/dial';
import { rationals, step } from '../geom/snapset';

const spySound = () => {
  const played = [];
  return { played, sound: { tick: (dir) => played.push(dir > 0 ? 'up' : 'down'), refuse: () => played.push('bump') } };
};

describe('dial — clamp, then snap', () => {
  it('clamps with constant bounds then snaps on the step', () => {
    const d = dial({ value: 0, min: 0, max: 10, step: 0.5 });
    d.set(3.3, 'drag');
    expect(d.get()).toBe(3.5);
    d.set(42, 'drag');
    expect(d.get()).toBe(10);
    d.set(-7, 'drag');
    expect(d.get()).toBe(0);
  });

  it('bounds may be functions of the state, read at each set', () => {
    let room = 4;
    const d = dial({ value: 0, min: 0, max: () => room, step: 1 });
    d.set(9, 'drag');
    expect(d.get()).toBe(4);
    room = 7;
    d.set(9, 'drag');
    expect(d.get()).toBe(7);
    expect(d.bounds()).toEqual([0, 7]);
  });

  it('a bound function receives the current value (bench.js `at(bound, v)`)', () => {
    const seen = [];
    const d = dial({
      value: 2,
      min: 0,
      max: (v) => {
        seen.push(v);
        return 10;
      },
      step: 1,
    });
    seen.length = 0;
    d.set(5, 'key');
    expect(seen[0]).toBe(2);
  });

  it('a stop past a bound steps back inside (a bound off the grid)', () => {
    const d = dial({ value: 0, min: 0.05, max: 0.95, step: 0.1 });
    d.set(1, 'drag');
    expect(d.get()).toBe(0.9);
    d.set(0, 'drag');
    expect(d.get()).toBe(0.1);
  });

  it('exact values: 3 × 0.1 is 0.3, never 0.30000000000000004 — set, nudge, bounds', () => {
    const d = dial({ value: 0, min: 0, max: 1, step: 0.1 });
    for (let i = 0; i < 3; i += 1) d.nudge(1, 'key');
    expect(d.get()).toBe(0.3);
    d.set(0.1 + 0.2, 'typed');
    expect(d.get()).toBe(0.3);
    d.nudge(7, 'key');
    expect(d.get()).toBe(1);
    d.nudge(-3, 'key');
    expect(d.get()).toBe(0.7);
    const e = dial({ value: 0, min: 0, max: 0.30000000000000004, step: 0.1 });
    e.toBounds('max');
    expect(e.get()).toBe(0.3);
  });

  it('value lists walk an index; fractions keep their exact value', () => {
    const d = dial({ values: [-2, -1, { n: -1, d: 2 }, { n: 1, d: 2 }, 1, 2], value: 1 });
    d.nudge(-1, 'key');
    expect(d.get()).toBe(0.5);
    expect(d.exact()).toEqual({ n: 1, d: 2 });
    d.nudge(-1, 'key');
    expect(d.get()).toBe(-0.5);
    d.set(-1.4, 'drag');
    expect(d.get()).toBe(-1);
    d.toBounds('max');
    expect(d.get()).toBe(2);
  });

  it('rational stops return an exact fraction beside the number', () => {
    const changes = [];
    const d = dial({ snap: rationals({ dens: [3, 4] }), value: 0, onChange: (v, info) => changes.push(info.exact) });
    d.set(0.34, 'drag');
    expect(d.get()).toBeCloseTo(1 / 3, 12);
    expect(changes.at(-1)).toEqual({ n: 1, d: 3 });
  });

  it('magnet then grid: the magnet holds what it catches, the grid the rest', () => {
    const d = dial({ value: 0, min: 0, max: 100, step: 5, magnet: { targets: [12, 37, 61], tolerance: 2 } });
    d.set(13.5, 'drag');
    expect(d.get()).toBe(12);
    d.set(20.2, 'drag');
    expect(d.get()).toBe(20);
    d.set(38.9, 'drag');
    expect(d.get()).toBe(37);
    // a key stops at the nearest stop of either: 12 → 15 → 20
    d.set(12, 'api');
    d.nudge(1, 'key');
    expect(d.get()).toBe(15);
  });

  it('wrap: the value goes round, bounds ignored, a nudge wraps', () => {
    const d = dial({ value: 345, wrap: [0, 360], step: 15 });
    d.nudge(1, 'key');
    expect(d.get()).toBe(0);
    d.nudge(-1, 'key');
    expect(d.get()).toBe(345);
    d.set(-30, 'drag');
    expect(d.get()).toBe(330);
    d.set(359, 'drag');
    expect(d.get()).toBe(0);
    d.toBounds('max');
    expect(d.get()).toBe(345);
    expect(() => dial({ wrap: [0, 360], unwrap: true })).toThrow();
  });

  it('unwrap: a dragged angle counts turns; a typed one is taken as written', () => {
    const d = dial({ value: 350, unwrap: true, min: -720, max: 720, step: 1 });
    d.set(10, 'drag'); // 350 → 10 read continuously: 370
    expect(d.get()).toBe(370);
    d.set(20, 'typed');
    expect(d.get()).toBe(20);
  });

  it('every source gives the same value for the same wish', () => {
    const wishes = [0.04, 0.26, 3.333, 7.75, 12, -1];
    for (const w of wishes) {
      const got = ['drag', 'key', 'step', 'typed', 'tap', 'api'].map((src) => {
        const d = dial({ value: 0, min: 0, max: 10, step: 0.25 });
        d.set(w, src);
        return d.get();
      });
      expect(new Set(got).size).toBe(1);
    }
    expect(() => dial({}).set(1, 'mouse')).toThrow();
  });
});

describe('dial — what it says and when', () => {
  it('onChange only on a new value (P9), with prev, source and direction', () => {
    const seen = [];
    const d = dial({
      value: 2,
      min: 0,
      max: 10,
      step: 1,
      onChange: (v, info) => seen.push([v, info.source, info.prev, info.dir]),
    });
    d.set(2.2, 'drag');
    d.set(2.4, 'drag');
    expect(seen).toEqual([]);
    d.set(3.6, 'drag');
    expect(seen).toEqual([[4, 'drag', 2, 1]]);
  });

  it('a nudge at a bound plays refuse (bump), leaves the value, says nothing', () => {
    const { played, sound } = spySound();
    const seen = [];
    const d = dial({ value: 10, min: 0, max: 10, step: 1, sound, onChange: (v) => seen.push(v) });
    expect(d.nudge(1, 'key')).toBe(false);
    expect(d.get()).toBe(10);
    expect(played).toEqual(['bump']);
    expect(seen).toEqual([]);
    expect(d.nudge(-2, 'key')).toBe(true);
    expect(played).toEqual(['bump', 'down']);
  });

  it('never plays bad: the refusal is a bump', () => {
    const { played, sound } = spySound();
    const d = dial({ value: 0, min: 0, max: 1, step: 1, sound });
    d.nudge(-1, 'key');
    d.toBounds('min');
    expect(played).toEqual(['bump', 'bump']);
  });

  it('final: key / typed / tap commit; drag and step commit on release; api does not', () => {
    const commits = [];
    const d = dial({ value: 0, min: 0, max: 10, step: 1, onCommit: (v, info) => commits.push([v, info.source]) });
    d.set(3, 'drag');
    d.nudge(1, 'step');
    d.set(6, 'api');
    expect(commits).toEqual([]);
    d.commit('drag');
    d.nudge(1, 'key');
    d.set(2, 'typed');
    d.set(2, 'typed'); // he validated what was there: committed again
    d.set(9, 'api', { final: true });
    expect(commits).toEqual([
      [6, 'drag'],
      [7, 'key'],
      [2, 'typed'],
      [2, 'typed'],
      [9, 'api'],
    ]);
  });

  it('a locked dial refuses everything, silently; watchers hear the lock', () => {
    const { played, sound } = spySound();
    const heard = [];
    const d = dial({ value: 4, min: 0, max: 10, step: 1, sound });
    d.watch((v, info) => heard.push(info.source));
    d.lock(true);
    expect(d.set(7, 'drag')).toBe(false);
    expect(d.nudge(1, 'key')).toBe(false);
    expect(d.get()).toBe(4);
    expect(played).toEqual([]);
    d.lock(false);
    d.set(5, 'key');
    expect(heard).toEqual(['lock', 'lock', 'key']);
  });

  it('text: the French writing with the step decimals, or the world format', () => {
    expect(dial({ value: 1.5, step: 0.25 }).text()).toBe('1,5');
    expect(dial({ value: 1200, step: 100 }).text()).toBe('1\u202f200'); // num.fr: a narrow space between thousands
    expect(dial({ value: 45, step: 15, format: (v) => `${v}°` }).text()).toBe('45°');
  });

  it('fit previews without setting; a custom SnapSet is accepted', () => {
    const d = dial({ value: 0, min: 0, max: 20, snap: step(4, { origin: 1 }) });
    expect(d.fit(10)).toBe(9);
    expect(d.get()).toBe(1);
  });
});
