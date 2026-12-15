// The scene family « scale » (scenes/scale.jsx). No DOM environment for vitest here: the drawing is checked by a server
// render for the three variants of « La bille plus lourde » (9, 27, 81 balls), and the behaviour — every action, the
// acts against the adversary, the sandbox, settle, stop — on the React-free core `createScale`.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createScale, layout, BOX } from './scale';

const VARIANTS = ['9', '27', '81'].map((n) => ({ n }));
const SANDBOX = { balls: 3, weighings: 1, title: 'Essaie avec trois billes', done: 'sbok', unequal: 'sbuneq', empty: 'sbempty' };
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0], random = () => 0) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createScale({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep, random });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
  return done;
};
/** His hand: these balls on the left, those on the right, then « Peser ». */
const weighing = async (scene, left, right) => {
  for (const b of left) scene.move(b, 'L');
  for (const b of right) scene.move(b, 'R');
  await scene.press();
};
const SAY = { unequal: 'uneq', empty: 'empty', plan: 'plan', found: 'found', many: 'many' };

describe('the scene « scale » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the balance and ${props.n} balls, with and without the sandbox`, () => {
      for (const sandbox of [null, SANDBOX]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="scale"');
        expect(html).toContain(`data-tl-ball="${props.n}"`);
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });

    it(`keeps every one of ${props.n} balls inside the room, on the table and on the pans`, async () => {
      const { scene } = make(props);
      const n = Number(props.n);
      for (const v of [scene.view()]) {
        for (const p of layout(v)) {
          expect(p.x - p.d / 2).toBeGreaterThanOrEqual(10);
          expect(p.x + p.d / 2).toBeLessThanOrEqual(BOX.w - 10);
          expect(p.y + p.d / 2).toBeLessThanOrEqual(BOX.h - 12);
        }
      }
      // a third of the balls on each pan, tipped either way: still inside, still above the table
      const third = Math.min(9, Math.floor(n / 3));
      for (let b = 1; b <= third; b += 1) await scene.do('put', { ball: b, to: 'L', instant: true });
      for (let b = third + 1; b <= 2 * third; b += 1) await scene.do('put', { ball: b, to: 'R', instant: true });
      for (const tilt of [1, 0, -1]) {
        const spots = layout({ ...scene.view(), tilt });
        spots.forEach((p, i) => {
          if (scene.view().at[i] === 'T') return;
          expect(p.x - p.d / 2).toBeGreaterThanOrEqual(0);
          expect(p.x + p.d / 2).toBeLessThanOrEqual(BOX.w);
          expect(p.y - p.d / 2).toBeGreaterThan(40);
          expect(p.y + p.d / 2).toBeLessThan(404);
        });
      }
    });
  }
});

describe('the scene « scale » — actions', () => {
  it('reads its number of balls from its settings', () => {
    for (const props of VARIANTS) expect(make(props).scene.view().n).toBe(Number(props.n));
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    for (const instant of [false, true]) {
      const { scene } = make();
      await expect(scene.do('reset', { n: 9, instant })).resolves.toBeUndefined();
      await scene.do('put', { ball: 1, to: 'L', instant });
      await scene.do('put', { ball: 2, to: 'R', instant });
      await scene.do('weigh', { instant });
      expect(scene.view()).toMatchObject({ count: 1, result: 'level', suspects: 7 });
      expect(scene.view().at.every((a) => a === 'T')).toBe(true); // back on the table after a weighing
      await scene.do('put', { ball: 3, to: 'L', instant });
      await scene.do('back', { instant });
      expect(scene.view().at[2]).toBe('T');
      await scene.do('mark', { what: 'count', on: true, instant });
      await scene.do('split', { on: true, instant });
      expect(scene.view().marks.count && scene.view().split).toBe(true);
      await scene.do('auto', { plan: 'thirds', n: 9, instant });
      expect(scene.view()).toMatchObject({ count: 2, suspects: 1 });
    }
  });

  it('refuses an invalid weighing: empty or unequal pans change nothing', async () => {
    const { scene } = make();
    expect(scene.refusal()).toBe('empty');
    await scene.do('put', { ball: 1, to: 'L', instant: true });
    expect(scene.refusal()).toBe('empty');
    await scene.do('put', { ball: 2, to: 'L', instant: true });
    await scene.do('put', { ball: 3, to: 'R', instant: true });
    expect(scene.refusal()).toBe('unequal');
    await scene.do('weigh', { instant: true });
    expect(scene.view().count).toBe(0);
  });

  it('the adversary always keeps the largest group, so the answer of a weighing is consistent', async () => {
    const { scene } = make();
    // 4 against 4, one aside: the beam tips (four suspects left, on the left)
    for (const b of [1, 2, 3, 4]) await scene.do('put', { ball: b, to: 'L', instant: true });
    for (const b of [5, 6, 7, 8]) await scene.do('put', { ball: b, to: 'R', instant: true });
    await scene.do('weigh', { instant: true });
    expect(scene.view()).toMatchObject({ result: 'L', suspects: 4 });
    expect(scene.view().sus.slice(0, 4)).toEqual([true, true, true, true]);
    // a cleared ball stays cleared whatever comes next
    await scene.do('put', { ball: 9, to: 'L', instant: true });
    await scene.do('put', { ball: 1, to: 'R', instant: true });
    await scene.do('weigh', { instant: true });
    expect(scene.view().sus[8]).toBe(false);
    expect(scene.view().suspects).toBe(3);
  });

  it('a plan played by the scene: halves cost three weighings on 9 balls, thirds two', async () => {
    const { scene } = make();
    await scene.do('auto', { plan: 'halves', n: 9, instant: true });
    expect(scene.view()).toMatchObject({ count: 3, suspects: 1 });
    expect(scene.view().found).toBeTruthy();
    await scene.do('auto', { plan: 'thirds', n: 9, instant: true });
    expect(scene.view()).toMatchObject({ count: 2, suspects: 1 });
    await scene.do('auto', { plan: 'thirds', n: 27, instant: true });
    expect(scene.view().count).toBe(3);
    await scene.do('auto', { plan: 'thirds', n: 81, instant: true });
    expect(scene.view().count).toBe(4);
  });

  it('resolves an unknown action quietly; stop leaves the story’s balls on the table', async () => {
    const { scene } = make(VARIANTS[1]);
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
    await scene.do('reset', { n: 9 });
    await scene.do('mark', { what: 'pans', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ n: 27, count: 0, mode: null, marks: {}, split: false, suspects: 27 });
  });
});

describe('the scene « scale » — his gestures', () => {
  it('a tap cycles a ball table → left → right → table; nothing moves outside an act', async () => {
    const { scene } = make();
    scene.move(1);
    expect(scene.view().at[0]).toBe('T'); // no act yet
    const c = ctx();
    scene.act('once', { balls: 9, say: SAY }, c);
    scene.move(1);
    expect(scene.view().at[0]).toBe('L');
    scene.move(1);
    expect(scene.view().at[0]).toBe('R');
    scene.move(1);
    expect(scene.view().at[0]).toBe('T');
    scene.move(1, 'R'); // a drag drops it straight on a pan
    expect(scene.view().at[0]).toBe('R');
    scene.clear();
    expect(scene.view().at[0]).toBe('T');
  });

  it('act weigh with the halves: a wrong split hears « plan », unequal pans their own line; three weighings', async () => {
    const c = ctx();
    const { scene } = make();
    const p = scene.act('weigh', { balls: 9, plan: 'halves', say: SAY }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    await weighing(scene, [1, 2, 3], [4, 5]);
    expect(c.say).toHaveBeenLastCalledWith('uneq', 'bad');
    scene.clear();
    await weighing(scene, [1, 2, 3], [4, 5, 6]);
    expect(c.say).toHaveBeenLastCalledWith('plan', 'bad');
    expect(scene.view().count).toBe(0);
    scene.clear();
    await weighing(scene, [1, 2, 3, 4], [5, 6, 7, 8]);
    expect(scene.view()).toMatchObject({ count: 1, suspects: 4 });
    await weighing(scene, [1, 2], [3, 4]);
    expect(scene.view().suspects).toBe(2);
    expect(await settled(p)).toBe(false);
    await weighing(scene, [1], [2]);
    expect(scene.view()).toMatchObject({ count: 3, suspects: 1, mode: null });
    expect(c.say).toHaveBeenLastCalledWith('found', 'good');
    expect(await settled(p)).toBe(true);
  });

  it('act weigh with the thirds: two weighings, the balance answers « level » and accuses the balls left aside', async () => {
    const c = ctx();
    const { scene } = make();
    const p = scene.act('weigh', { balls: 9, plan: 'thirds', say: SAY }, c);
    await weighing(scene, [1, 2, 3, 4], [5, 6, 7, 8]);
    expect(c.say).toHaveBeenLastCalledWith('plan', 'bad');
    scene.clear();
    await weighing(scene, [1, 2, 3], [4, 5, 6]);
    expect(scene.view()).toMatchObject({ result: 'level', suspects: 3 });
    expect(scene.view().sus.slice(6)).toEqual([true, true, true]);
    await weighing(scene, [7], [8]);
    expect(scene.view()).toMatchObject({ count: 2, found: 9 });
    expect(await settled(p)).toBe(true);
  });

  it('act once: whatever single weighing he makes on 9 balls, at least three suspects stay', async () => {
    const splits = [[[1], [2]], [[1, 2], [3, 4]], [[1, 2, 3], [4, 5, 6]], [[1, 2, 3, 4], [5, 6, 7, 8]]];
    for (const [left, right] of splits) {
      const c = ctx();
      const { scene } = make();
      const p = scene.act('once', { balls: 9, say: SAY }, c);
      await weighing(scene, left, right);
      expect(scene.view().count).toBe(1);
      expect(scene.view().suspects).toBeGreaterThanOrEqual(3);
      expect(c.say).toHaveBeenLastCalledWith('many', 'good');
      expect(await settled(p)).toBe(true);
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make();
    await scene.settle('weigh', { balls: 9, plan: 'halves' });
    expect(scene.view()).toMatchObject({ count: 3, suspects: 1, mode: null });
    await scene.settle('weigh', { balls: 9, plan: 'thirds' });
    expect(scene.view()).toMatchObject({ count: 2, suspects: 1 });
    await scene.settle('once', { balls: 9 });
    expect(scene.view()).toMatchObject({ count: 1, suspects: 3, mode: null });
  });

  it('the sandbox: three balls, an honest scale, one weighing, and he finds it', async () => {
    for (const r of [0, 0.5, 0.9]) {
      const { scene } = make(VARIANTS[2], () => r);
      const talk = { say: vi.fn(), hush: vi.fn() };
      scene.sandbox(SANDBOX, talk);
      expect(scene.view()).toMatchObject({ n: 3, mode: 'sandbox', honest: true });
      await weighing(scene, [1, 2], [3]);
      expect(talk.say).toHaveBeenLastCalledWith('sbuneq', 'bad');
      scene.clear();
      await scene.press();
      expect(talk.say).toHaveBeenLastCalledWith('sbempty', 'bad');
      await weighing(scene, [1], [2]);
      const heavy = Math.floor(r * 3) + 1;
      expect(scene.view().found).toBe(heavy); // the honest scale points at the ball drawn
      expect(talk.say).toHaveBeenLastCalledWith('sbok', 'good');
      await scene.press(); // no second weighing
      expect(scene.view().count).toBe(1);
      await scene.stop(); // the search's stop keeps the sandbox
      expect(scene.view()).toMatchObject({ n: 3, mode: 'sandbox', count: 0 });
      scene.sandbox(null);
      expect(scene.view().mode).toBe(null);
    }
  });
});
