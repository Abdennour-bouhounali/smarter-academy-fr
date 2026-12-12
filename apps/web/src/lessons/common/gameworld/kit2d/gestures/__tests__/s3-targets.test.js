// KIT2D GESTURES S3 — core/targets.js: a drop is accepted anywhere on the target's SHAPE (§5.8, §10.1 targets.test).
import { describe, expect, it } from 'vitest';
import { dropSnap } from '../../snap';
import { seeded } from '../../resume';
import { capsule, circle, rect } from '../geom/region';
import { glideBack, hotOf, pick, regionOf, under } from '../core/targets';

describe('targets — the shape, not the centre', () => {
  it('a drop at the far end of a 510-wide table is accepted (the bdFestival case)', () => {
    const table = { id: 'table', region: rect(200, 300, 510, 120) };
    expect(pick([705, 360], [table]).verdict).toBe('ok');
    expect(pick([725, 360], [table]).verdict).toBe('ok'); // within the reach pad (24)
    expect(pick([740, 360], [table]).verdict).toBe('miss');
    // the old catch (90 around the centre) refused it
    expect(dropSnap([705, 360], [{ c: [455, 360] }], { radius: 90 }).verdict).toBe('miss');
  });

  it('a thin side is hit (a capsule never under 28 wide)', () => {
    const side = { id: 'AB', region: capsule([100, 100], [400, 100], 4) };
    expect(pick([250, 113], [side], { pad: 0 }).verdict).toBe('ok');
    expect(pick([250, 115], [side], { pad: 0 }).verdict).toBe('miss');
  });

  it('refused vs miss; only accepts() === true accepts, and the world’s words come back', () => {
    const t = [
      { id: 'a', region: circle([0, 0], 30), accepts: () => ({ say: 'déjà pris', family: 'full', sound: 'bump' }) },
      { id: 'b', region: circle([200, 0], 30), accepts: () => 'yes' }, // truthy is NOT true
      { id: 'c', region: circle([400, 0], 30), accepts: () => true },
    ];
    expect(pick([0, 0], t)).toMatchObject({ verdict: 'refused', say: 'déjà pris', family: 'full', sound: 'bump' });
    expect(pick([200, 0], t).verdict).toBe('refused');
    expect(pick([400, 0], t)).toMatchObject({ verdict: 'ok', index: 2 });
    expect(pick([1000, 0], t)).toMatchObject({ verdict: 'miss', target: null, index: -1 });
    expect(pick([400, 0], t, { fits: () => false }).verdict).toBe('refused');
  });

  it('ties at distance 0 go to the smaller region (a slot drawn on a table), then the nearest centre', () => {
    const table = { id: 'table', region: rect(0, 0, 600, 300) };
    const slot = { id: 'slot', region: rect(480, 200, 60, 60) };
    expect(pick([500, 220], [table, slot]).target.id).toBe('slot');
    expect(pick([300, 150], [table, slot]).target.id).toBe('table');
    const twins = [
      { id: 'l', region: rect(0, 0, 100, 100) },
      { id: 'r', region: rect(90, 0, 100, 100) },
    ];
    expect(pick([96, 50], twins).target.id).toBe('r'); // inside both, equal size: the nearer centre (44 vs 46)
    expect(pick([94, 50], twins).target.id).toBe('l');
    expect(pick([95, 50], twins).target.id).toBe('l'); // a perfect tie: the first listed
  });

  it('the nearest is judged alone: a refusal never falls through to another target', () => {
    const t = [
      { id: 'full', region: circle([0, 0], 20), accepts: () => ({ say: 'plein' }) },
      { id: 'free', region: circle([45, 0], 20) },
    ];
    expect(pick([10, 0], t)).toMatchObject({ verdict: 'refused', target: t[0] });
  });

  it('compatibility: { c } targets with pad 0 and radius 90 catch exactly what dropSnap caught', () => {
    const rand = seeded(9);
    const slots = Array.from({ length: 6 }, () => ({ c: [rand() * 900, rand() * 700] }));
    for (let i = 0; i < 4000; i += 1) {
      const at = [rand() * 960, rand() * 712];
      const old = dropSnap(at, slots, { radius: 90 });
      const now = pick(at, slots, { pad: 0, radius: 90 });
      expect(now.index === -1 ? null : now.index).toBe(old.slot);
    }
  });

  it('hot: the hand, the piece’s centre, or the ghost region', () => {
    expect(hotOf('hand', { hand: [1, 2], piece: [3, 4] })).toEqual([1, 2]);
    expect(hotOf('piece-centre', { hand: [1, 2], piece: [3, 4] })).toEqual([3, 4]);
    const ghost = rect(90, 0, 40, 40);
    const t = [{ id: 't', region: rect(0, 0, 100, 100) }];
    expect(under(hotOf('piece-region', { ghost }), t, { pad: 0 })?.target.id).toBe('t'); // they overlap
    expect(under(rect(130, 0, 40, 40), t, { pad: 0 })).toBeNull();
  });

  it('regionOf refuses a target with no shape', () => {
    expect(() => regionOf({ id: 'x' })).toThrow();
    expect(regionOf({ c: [0, 0] }, 90).distance([90, 0])).toBe(0);
  });

  it('a refused drop glides back in 8 steps through env.later (the count never depends on the screen)', () => {
    for (const steps of [8]) {
      const queue = [];
      const env = { later: (fn) => queue.push(fn) };
      const seen = [];
      let done = false;
      const g = glideBack(
        env,
        [400, 100],
        [100, 100],
        (p) => seen.push(p),
        () => (done = true),
      );
      expect(g.busy()).toBe(true);
      while (queue.length) queue.shift()();
      expect(seen).toHaveLength(steps);
      expect(seen.at(-1)).toEqual([100, 100]);
      expect(done).toBe(true);
    }
  });
});
