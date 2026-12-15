// The scene family « chocolate » (scenes/chocolate.jsx). No DOM environment for vitest here (no jsdom): the drawing is
// checked by a server render for the three variants of « La tablette de chocolat », the behaviour — every action, the
// acts, settle, stop, the sandbox's small bar — on its React-free core `createChocolate`, the very object the
// component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createChocolate, groovesOf, layout } from './chocolate';

const VARIANTS = [3, 5, 6].map((c) => ({ rows: 4, cols: String(c) }));
const SANDBOX = { rows: 2, cols: 2, title: 'Casse une petite tablette de 2 sur 2', done: 'stop' };
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0], extra = {}) => {
  const fx = vi.fn();
  const scene = createChocolate({ props, fx, sleep: instantSleep, ...extra });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const flush = async () => {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
};
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  await flush();
  return done;
};
/** Breaks the first groove of the first piece that still has one (a touch of his hand). */
const touchFirst = async (scene) => {
  const p = scene.view().pieces.find((x) => groovesOf(x).length);
  const g = groovesOf(p)[0];
  await scene.touch(p.id, g.dir, g.at);
  return g;
};

describe('the scene « chocolate » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws a bar of 4 × ${props.cols}, with and without the sandbox`, () => {
      for (const sandbox of [null, SANDBOX]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="chocolate"');
        expect(html).toContain(`data-tl-cols="${props.cols}"`);
        expect(html).toContain('data-tl-breaks="0"');
        expect(html).toContain('data-tl-pieces="1"');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        // the whole bar shows its (3 + cols − 1) grooves; none answers the hand outside an act
        expect(html.match(/data-tl-groove="/g)).toHaveLength(3 + Number(props.cols) - 1);
        expect(html.split('data-tl-sandbox')[0]).not.toContain('role="button"');
        if (sandbox) expect(html.match(/data-tl-mini-groove="/g)).toHaveLength(2);
      }
    });
  }

  it('fits every bar inside the room, with squares large enough to touch', () => {
    for (const [rows, cols] of [[4, 3], [4, 5], [4, 6], [2, 3]]) {
      const box = { x: 44, y: 118, w: 332, h: 440, max: 92 };
      const l = layout(rows, cols, box);
      expect(l.ox).toBeGreaterThanOrEqual(box.x - 0.01);
      expect(l.ox + l.bw).toBeLessThanOrEqual(box.x + box.w + 0.01);
      expect(l.oy + l.bh).toBeLessThanOrEqual(box.y + box.h + 0.01);
      expect(l.P).toBeGreaterThanOrEqual(50);
    }
  });
});

describe('the scene « chocolate » — actions', () => {
  it('reads its bar from its settings', () => {
    for (const props of VARIANTS) {
      const v = make(props).scene.view();
      expect(v).toMatchObject({ rows: 4, cols: Number(props.cols), breaks: 0, count: 1, whole: false });
    }
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { rows: 2, cols: 3 }],
      ['snap', { dir: 'v', at: 1 }],
      ['mark', { what: 'bar', on: true }],
      ['data', { n: 1 }],
      ['diff', { on: true }],
      ['reset', {}],
      ['snap', { dir: 'h', at: 2 }],
      ['snap', { dir: 'v', at: 1, along: 0 }],
      ['crumble', {}],
    ];
    for (const instant of [false, true]) {
      const { scene } = make(VARIANTS[2]);
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ rows: 4, cols: 6, count: 24, breaks: 23, whole: true, diff: true, data: 1 });
      expect(v.marks.bar).toBe(true);
    }
  });

  it('snap breaks only the piece crossed at that place; a groove that crosses two pieces does nothing', async () => {
    const { scene, fx } = make(VARIANTS[1]);
    await scene.do('snap', { dir: 'h', at: 2 });
    expect(scene.view()).toMatchObject({ count: 2, breaks: 1 });
    expect(fx).toHaveBeenCalledWith('up');
    await scene.do('snap', { dir: 'v', at: 1, along: 0 }); // the top half only
    expect(scene.view().pieces.map((p) => `${p.h}x${p.w}`).sort()).toEqual(['2x1', '2x4', '2x5']);
    const top = scene.view().pieces.find((p) => p.r === 0 && p.c === 0);
    await scene.touch(top.id, 'h', 2); // the line between the halves is no groove of any piece now
    expect(scene.view().breaks).toBe(2);
    await scene.do('snap', { dir: 'h', at: 9 });
    expect(scene.view().breaks).toBe(2);
  });

  it('crumble ends on squares alone, the counters at rows × cols − 1 and rows × cols', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('crumble');
      const n = 4 * Number(props.cols);
      expect(scene.view()).toMatchObject({ breaks: n - 1, count: n, whole: true });
    }
  });

  it('resolves an unknown action quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves an intact bar of the statement, marks and chip off', async () => {
    const { scene } = make(VARIANTS[1]);
    await scene.do('reset', { rows: 2, cols: 3 });
    await scene.do('crumble');
    await scene.do('mark', { what: 'counters', on: true });
    await scene.do('diff', { on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ rows: 4, cols: 5, count: 1, breaks: 0, diff: false, marks: {}, mode: null });
  });
});

describe('the scene « chocolate » — his gestures', () => {
  it('outside an act his touch breaks nothing', async () => {
    const { scene } = make();
    await touchFirst(scene);
    expect(scene.view().breaks).toBe(0);
  });

  it('act split: whatever his order, 2 × 3 ends after 5 breaks; it resolves then, and not before', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('split', { rows: 2, cols: 3 }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view()).toMatchObject({ mode: 'split', rows: 2, cols: 3 });
    for (let k = 1; k < 5; k += 1) {
      await touchFirst(scene);
      expect(await settled(p)).toBe(false);
    }
    expect(scene.view().count - scene.view().breaks).toBe(1);
    await touchFirst(scene);
    expect(c.hush).toHaveBeenCalledTimes(5);
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ breaks: 5, count: 6, whole: true, mode: null });
  });

  it('act split with other: the same first break hears `same` and the bar is whole again; another first break counts 5', async () => {
    const { scene } = make();
    const first = scene.act('split', { rows: 2, cols: 3 }, ctx());
    const g = await touchFirst(scene); // his first break, the first time
    while (!scene.view().whole) await touchFirst(scene);
    await first;
    const c = ctx();
    const p = scene.act('split', { rows: 2, cols: 3, other: true, say: { same: 'q3same' } }, c);
    const bar = scene.view().pieces[0];
    await scene.touch(bar.id, g.dir, g.at);
    expect(c.say).toHaveBeenLastCalledWith('q3same', 'bad');
    expect(scene.view()).toMatchObject({ breaks: 0, count: 1, mode: 'split' });
    const again = scene.view().pieces[0];
    await scene.touch(again.id, 'h', 1); // another start
    expect(scene.view().breaks).toBe(1);
    while (!scene.view().whole) await touchFirst(scene);
    expect(await settled(p)).toBe(true);
    expect(scene.view().breaks).toBe(5);
  });

  it('act breaks: resolves after the asked number of breaks; each break adds one piece', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      const p = scene.act('breaks', { count: 3, rows: 4, cols: props.cols }, ctx());
      for (let k = 1; k <= 3; k += 1) {
        const before = scene.view().count;
        await touchFirst(scene);
        expect(scene.view().count).toBe(before + 1);
        expect(await settled(p)).toBe(k === 3);
      }
      expect(scene.view()).toMatchObject({ breaks: 3, count: 4, mode: null });
    }
  });

  it('« Recommencer » during an act: the bar is whole again and the act goes on from zero', async () => {
    const { scene, fx } = make();
    const p = scene.act('breaks', { count: 2 }, ctx());
    await touchFirst(scene);
    scene.restart();
    expect(fx).toHaveBeenCalledWith('down');
    expect(scene.view()).toMatchObject({ breaks: 0, count: 1, mode: 'breaks' });
    await touchFirst(scene);
    expect(await settled(p)).toBe(false);
    await touchFirst(scene);
    expect(await settled(p)).toBe(true);
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('split', { rows: 2, cols: 3 });
    expect(scene.view()).toMatchObject({ rows: 2, cols: 3, breaks: 5, whole: true, mode: null });
    await scene.settle('breaks', { count: 3, rows: 4, cols: '6' });
    expect(scene.view()).toMatchObject({ rows: 4, cols: 6, breaks: 3, count: 4 });
  });

  it('the sandbox bar (free) breaks completely in 3 breaks, then nothing is left to break', async () => {
    const { scene } = make({ rows: 2, cols: 2 }, { free: true });
    for (let k = 0; k < 3; k += 1) await touchFirst(scene);
    expect(scene.view()).toMatchObject({ breaks: 3, count: 4, whole: true });
    expect(scene.view().pieces.every((p) => groovesOf(p).length === 0)).toBe(true);
    scene.restart();
    expect(scene.view()).toMatchObject({ breaks: 0, count: 1 });
  });
});
