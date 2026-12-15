// The scene family « fence » (scenes/fence.jsx). No DOM environment for vitest here: the drawing is checked by a
// server render for the three variants of « Les poteaux de la clôture » (24, 30, 36 m, a post every 3 m), and the
// behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core `createFence`, the very object
// the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, countIntervals, createFence, fenceNumbers, lineGeometry, loopGeometry } from './fence';

const VARIANTS = [24, 30, 36].map((l) => ({ length: String(l), step: 3, loopW: 6, loopH: 3 }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[1]) => {
  const fx = vi.fn();
  const scene = createFence({ props, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « fence » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the field of ${props.length} m, with and without the sandbox`, () => {
      for (const sandbox of [null, { posts: 3, title: 'Plante les trois premiers poteaux', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="fence"');
        expect(html).toContain(`${props.length} m`);
        expect(html).toContain('data-tl-posts="0"');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        // one target per graduation: L/3 + 1 of them
        expect(html.match(/data-tl-spot=/g)).toHaveLength(Number(props.length) / 3 + 1);
      }
    });
  }

  it('keeps every graduation of each variant inside the box, wide enough to touch', () => {
    for (const props of VARIANTS) {
      const k = fenceNumbers(props);
      const { ppm, X } = lineGeometry(k.length);
      expect(X(0)).toBeGreaterThanOrEqual(20);
      expect(X(k.length)).toBeLessThanOrEqual(350);
      expect(ppm * k.step).toBeGreaterThanOrEqual(24);
    }
    const tiny = lineGeometry(3);
    expect(tiny.X(3) - tiny.X(0)).toBeLessThanOrEqual(110); // a fence of one interval stays a small fence
  });

  it('places the posts of the closed tour on the field’s edge, corners included', () => {
    const G = loopGeometry(6, 3);
    expect(G.P).toBe(18);
    expect(G.at(0)).toEqual(G.at(18));
    expect(G.at(6)[0]).toBeCloseTo(G.x0 + 6 * G.ppm);
    expect(G.path(15, 18)).toMatch(/^M/);
  });
});

describe('the scene « fence » — counting', () => {
  it('counts the intervals between planted neighbours, on a line and around a tour', () => {
    expect(countIntervals(new Set([0, 1, 2]), 3, false)).toBe(2);
    expect(countIntervals(new Set([0, 2]), 3, false)).toBe(0);
    expect(countIntervals(new Set([0, 1, 2, 3, 4, 5]), 6, true)).toBe(6);
    expect(countIntervals(new Set([0, 1, 2, 3, 4]), 6, true)).toBe(4);
  });

  it('reads its numbers from its settings, never its own', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', { full: true });
      const l = Number(props.length);
      expect(scene.view()).toMatchObject({ posts: l / 3 + 1, intervals: l / 3, len: l });
    }
  });
});

describe('the scene « fence » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { length: 9 }],
      ['plant', { at: 0 }],
      ['plant', { at: 1 }],
      ['fill', {}],
      ['mark', { what: 'length', on: true }],
      ['data', { n: 3 }],
      ['table', { on: true }],
      ['pair', { on: true }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      expect(scene.view()).toMatchObject({ len: 9, posts: 4, intervals: 3, data: 3, table: true, pair: true });
      expect(scene.view().marks.length).toBe(true);
    }
  });

  it('plants, fills, and resets to a loop', async () => {
    const { scene, fx } = make();
    await scene.do('plant', { at: 0 });
    await scene.do('plant', { at: 2 });
    expect(scene.view()).toMatchObject({ posts: 2, intervals: 0 });
    expect(fx).toHaveBeenCalledWith('tap');
    await scene.do('fill');
    expect(scene.view()).toMatchObject({ posts: 11, intervals: 10 });
    await scene.do('reset', { shape: 'loop', full: true });
    expect(scene.view()).toMatchObject({ shape: 'loop', posts: 6, intervals: 6, closed: true });
  });

  it('resolves an unknown action or act quietly', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves an empty straight fence, no table, no mark', async () => {
    const { scene } = make();
    await scene.settle('build', { intervals: 2 });
    await scene.do('mark', { what: 'ends', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ shape: 'line', len: 30, posts: 0, table: false, rows: [], marks: {}, mode: null, pile: null, gap: false });
  });
});

describe('the scene « fence » — his gestures', () => {
  it('act run: Sophie’s L/3 posts stop one interval short, the end is flagged', async () => {
    for (const props of VARIANTS) {
      const l = Number(props.length);
      const { scene } = make(props);
      await scene.act('run', { posts: String(l / 3) }, ctx());
      expect(scene.view()).toMatchObject({ posts: l / 3, intervals: l / 3 - 1, pile: 0, gap: true });
      expect(scene.view().planted.at(-1)).toBe(l / 3 - 1); // the last post stands at L − 3 m
    }
    const { scene } = make();
    await scene.act('run', { posts: 11 }, ctx());
    expect(scene.view().gap).toBe(false); // enough posts: no gap
  });

  it('act build: « finie » too early says `short` and waits; complete says `right`, adds a row, resolves', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('build', { intervals: 2, short: 'short', right: 'ok' }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view()).toMatchObject({ mode: 'build', len: 6, spots: 3 });
    scene.tap(0);
    scene.tap(1);
    scene.finish();
    expect(c.say).toHaveBeenLastCalledWith('short', 'bad');
    expect(await settled(p)).toBe(false);
    scene.tap(1); // pulled out again
    expect(scene.view().posts).toBe(1);
    scene.tap(1);
    scene.tap(2);
    expect(scene.view()).toMatchObject({ posts: 3, intervals: 2 });
    scene.finish();
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ mode: null, table: true, rows: [{ kind: 'line', len: 6, intervals: 2, posts: 3 }] });
    scene.tap(0); // once over, a touch changes nothing
    expect(scene.view().posts).toBe(3);
  });

  it('act build three times fills the table 1→2, 2→3, 3→4', async () => {
    const { scene } = make();
    for (const n of [1, 2, 3]) {
      const c = ctx();
      const p = scene.act('build', { intervals: n, short: 's', right: 'r' }, c);
      for (let i = 0; i <= n; i += 1) scene.tap(i);
      scene.finish();
      expect(await settled(p)).toBe(true);
    }
    expect(scene.view().rows.map((r) => [r.intervals, r.posts])).toEqual([[1, 2], [2, 3], [3, 4]]);
  });

  it('act lone: another post hears `no`; the first post resolves', async () => {
    const { scene } = make();
    await scene.settle('build', { intervals: 3 });
    const c = ctx();
    const p = scene.act('lone', { right: 'ok', no: 'no' }, c);
    expect(scene.view()).toMatchObject({ mode: 'lone', pair: true, posts: 4 });
    scene.tap(2);
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    expect(scene.view().lone).toBe(2);
    expect(await settled(p)).toBe(false);
    scene.tap(0);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ loneFound: true, mode: null });
  });

  it('act loop: a hole says `short`; the closed tour has as many posts as intervals', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('loop', { right: 'ok', short: 'hole' }, c);
    expect(scene.view()).toMatchObject({ shape: 'loop', spots: 6, mode: 'loop' });
    for (const i of [0, 1, 2, 3, 4]) scene.tap(i);
    expect(scene.view()).toMatchObject({ posts: 5, intervals: 4, closed: false });
    scene.finish();
    expect(c.say).toHaveBeenLastCalledWith('hole', 'bad');
    scene.tap(5);
    expect(scene.view()).toMatchObject({ posts: 6, intervals: 6, closed: true });
    scene.finish();
    expect(await settled(p)).toBe(true);
    expect(scene.view().rows.at(-1)).toEqual({ kind: 'loop', intervals: 6, posts: 6 });
  });

  it('settle leaves the scene as each finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('run', { posts: '12' });
    expect(scene.view()).toMatchObject({ posts: 12, gap: true, len: 36 });
    await scene.settle('build', { intervals: 1 });
    await scene.settle('build', { intervals: 2 });
    expect(scene.view()).toMatchObject({ len: 6, posts: 3, table: true });
    await scene.settle('lone', { right: 'r', no: 'n' });
    expect(scene.view()).toMatchObject({ loneFound: true, pair: true, posts: 3 });
    await scene.settle('loop', {});
    expect(scene.view()).toMatchObject({ shape: 'loop', closed: true, posts: 6, intervals: 6 });
    expect(scene.view().rows).toHaveLength(3);
  });

  it('the sandbox plants the first posts of the real fence, no more', () => {
    const { scene } = make();
    expect(scene.sandboxTap(3, 3)).toBe(false); // the fourth graduation is not his yet
    expect(scene.view().posts).toBe(0);
    expect(scene.sandboxTap(0, 3)).toBe(false);
    expect(scene.sandboxTap(1, 3)).toBe(false);
    expect(scene.sandboxTap(2, 3)).toBe(true); // the three are standing: said once
    expect(scene.view()).toMatchObject({ posts: 3, intervals: 2 });
    scene.sandboxTap(2, 3);
    expect(scene.sandboxTap(2, 3)).toBe(false); // not twice
  });
});
