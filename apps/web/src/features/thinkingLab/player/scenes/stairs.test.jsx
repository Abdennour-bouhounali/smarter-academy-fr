// The scene family « stairs » (scenes/stairs.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « L’escalier de cubes »,
// and the scene's behaviour — every action, the three acts, the sandbox, settle, stop — on its React-free core
// `createStairs`, the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createStairs, geometry, stairsNumbers, FLOOR, X0, W, H } from './stairs';

const VARIANTS = [20, 30, 40].map((n) => ({ n: String(n), small: 5 }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0], extra = {}) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createStairs({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep, ...extra });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
  return done;
};
const render = (props, sandbox = null) => renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);

describe('the scene « stairs » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the decor for n = ${props.n}, with and without the sandbox`, () => {
      for (const sandbox of [null, { steps: 4, title: 'Pose la quatrième marche', done: 'stop' }]) {
        const html = render(props, sandbox);
        expect(html).toContain('data-tl-scene="stairs"');
        expect(html).toContain('LE DÉCOR');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('fits the small staircases, their rectangle and the twin aside inside the scene', () => {
    for (const m of [4, 5, 6]) {
      const { c, start, target } = geometry(m);
      expect(X0 + m * c).toBeLessThanOrEqual(W - 60); // room for the side's label
      expect(target.y).toBeGreaterThan(120); // the rectangle under the chips and the total
      expect(start.x + m * c).toBeLessThanOrEqual(W - 8);
      expect(start.y + m * c).toBeLessThan(FLOOR - m * c); // the twin aside never covers the blue staircase
      expect(start.x).toBeGreaterThan(0);
      expect(FLOOR + 62).toBeLessThan(H);
    }
  });

  it('reads its numbers from its settings', () => {
    expect(stairsNumbers({ n: '30', small: 5 })).toEqual({ n: 30, small: 5 });
    expect(stairsNumbers({})).toEqual({ n: 20, small: 5 });
  });
});

describe('the scene « stairs » — actions', () => {
  it('counts 1, 3, 6, 10, 15 cubes as the steps are laid', async () => {
    const { scene, changes } = make();
    await scene.do('reset', { size: 5 });
    const seen = [];
    for (let k = 1; k <= 5; k += 1) {
      await scene.do('build', { to: k });
      seen.push(scene.view().cubes);
    }
    expect(seen).toEqual([1, 3, 6, 10, 15]);
    // cube after cube, animated: every count from 1 to 15 was drawn
    expect(new Set(changes.map((v) => v.cubes))).toEqual(new Set(Array.from({ length: 16 }, (_, i) => i)));
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { size: 5, built: 2, count: true }],
      ['build', { to: 5 }],
      ['count', { on: true }],
      ['square', { on: true }],
      ['cut', {}],
      ['square', { on: false }],
      ['twin', { on: true }],
      ['fit', {}],
      ['sides', { on: true }],
      ['total', { on: true }],
      ['half', { on: true }],
      ['mark', { what: 'last', on: true }],
      ['big', { on: true }],
      ['nothing', {}],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ built: 5, cubes: 15, twin: true, flip: true, locked: true, sides: true, total: true, half: true, big: true, cut: false });
      expect({ x: v.tx, y: v.ty }).toEqual(geometry(5).target);
    }
  });

  it('draws every state of the three variants without a hole', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', { size: 5, built: 5, count: true });
      await scene.do('cut', { instant: true });
      await scene.do('twin', { on: true, locked: true });
      await scene.do('sides', { on: true });
      await scene.do('total', { on: true });
      await scene.do('big', { on: true });
      expect(scene.view().n).toBe(Number(props.n));
    }
  });

  it('a reset lays only what it is told, and never more steps than the staircase has', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 4, built: 9 });
    expect(scene.view()).toMatchObject({ size: 4, built: 4, cubes: 10 });
    await scene.do('build', { to: 2 });
    expect(scene.view()).toMatchObject({ built: 2, cubes: 3 });
  });
});

describe('the scene « stairs » — his gestures', () => {
  it('act build: only the place of the NEXT step answers, and the act ends at `upto`', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 5 });
    const c = ctx();
    const p = scene.act('build', { upto: 5 }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('build');
    expect(await scene.touchStep(3)).toBe(false); // a later step: nothing
    expect(scene.view().built).toBe(0);
    for (let k = 1; k <= 4; k += 1) await scene.touchStep(k);
    expect(await settled(p)).toBe(false);
    await scene.touchStep(5);
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ built: 5, cubes: 15, mode: null });
  });

  it('act cut: let go far from the corner → back, with his line; on the corner → the cut and 12,5', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 5, built: 5, count: true });
    const c = ctx();
    const p = scene.act('cut', { miss: 'q2miss' }, c);
    const { m, c: side } = geometry(5);
    scene.knifeTo(X0 + 60, FLOOR - 10);
    expect(await scene.knifeDrop()).toBe(false);
    expect(c.say).toHaveBeenCalledWith('q2miss', 'bad');
    expect(scene.view()).toMatchObject({ cut: false, knife: null, mode: 'cut' });
    scene.knifeTo(X0 + m * side - 10, FLOOR - m * side + 12);
    expect(await scene.knifeDrop()).toBe(true);
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ cut: true, square: true, mode: null });
  });

  it('act fit: dropped unturned on the blue → back aside with `flip`; turned and dropped → locked with `right`', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 5, built: 5 });
    const c = ctx();
    const p = scene.act('fit', { flip: 'q4flip', right: 'q4ok' }, c);
    const { target, start } = geometry(5);
    expect(scene.view()).toMatchObject({ twin: true, flip: false, tx: start.x, ty: start.y });
    scene.dragTwin(target.x + 10, target.y - 12);
    expect(await scene.dropTwin()).toBe('flip');
    expect(c.say).toHaveBeenCalledWith('q4flip', 'bad');
    expect(scene.view()).toMatchObject({ tx: start.x, ty: start.y, locked: false });
    scene.dragTwin(150, 200);
    expect(await scene.dropTwin()).toBe('free'); // anywhere else it stays where he let it go
    expect(scene.view()).toMatchObject({ tx: 150, ty: 200 });
    scene.flipTwin();
    scene.dragTwin(target.x - 20, target.y + 25);
    expect(await scene.dropTwin()).toBe('locked');
    expect(c.say).toHaveBeenCalledWith('q4ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ locked: true, flip: true, tx: target.x, ty: target.y, mode: null });
    scene.flipTwin();
    expect(scene.view().flip).toBe(true); // a locked staircase no longer turns
  });

  it('settle leaves the scene as each finished gesture left it, and asks nothing', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 5 });
    await scene.settle('build', { upto: 5 });
    expect(scene.view()).toMatchObject({ built: 5, cubes: 15, count: true, mode: null });
    await scene.settle('cut', {});
    expect(scene.view()).toMatchObject({ cut: true, square: true });
    await scene.settle('fit', {});
    expect(scene.view()).toMatchObject({ twin: true, locked: true, flip: true, ...{ tx: geometry(5).target.x } });
  });

  it('stop drops a waiting act and returns to a bare staircase', async () => {
    const { scene } = make();
    const p = scene.act('fit', {}, ctx());
    await scene.stop();
    expect(scene.view()).toMatchObject({ mode: null, twin: false, built: 0, size: 5 });
    expect(await settled(p)).toBe(false);
  });
});

describe('the scene « stairs » — the sandbox', () => {
  it('a staircase of 4 steps, 3 standing: he lays the 4th and reads 10, then nothing more', async () => {
    const onFull = vi.fn();
    const { scene } = make(VARIANTS[1], { onFull });
    scene.sandbox(4);
    expect(scene.view()).toMatchObject({ size: 4, built: 3, cubes: 6, count: true, mode: 'sandbox' });
    expect(await scene.more()).toBe(true);
    expect(scene.view()).toMatchObject({ built: 4, cubes: 10 });
    expect(onFull).toHaveBeenCalledTimes(1);
    expect(await scene.more()).toBe(false);
    expect(scene.view().built).toBe(4);
    await scene.stop(); // « ↺ » and the player's stop: back to 3 steps, the sandbox still open
    expect(scene.view()).toMatchObject({ built: 3, mode: 'sandbox' });
    expect(await scene.touchStep(4)).toBe(true); // the place on the scene works as the button
    expect(onFull).toHaveBeenCalledTimes(2);
    scene.unsandbox();
    expect(scene.view().mode).toBe(null);
  });

  it('keeps a staircase the presentation left when it already has the sandbox size', async () => {
    const { scene } = make();
    await scene.do('reset', { size: 4, built: 3, count: true });
    scene.sandbox(4);
    expect(scene.view()).toMatchObject({ size: 4, built: 3 });
    await scene.do('reset', { size: 5, built: 5 });
    scene.sandbox(4);
    expect(scene.view()).toMatchObject({ size: 4, built: 3 });
  });
});
