// The scene family « marks » (scenes/marks.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « La note qui manque », and
// the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core `createMarks`, the
// very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createMarks, marksNumbers, levelOf, frLevel, colX, twinX } from './marks';

const GOALS = [11, 12, 13];
const VARIANTS = GOALS.map((t) => ({ who: 'Yanis', marks: [14, 5, 7, 14], coef: 2, goal: String(t), max: 20 }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const fx = vi.fn();
  const scene = createMarks({ props, onChange: () => {}, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
  return done;
};
/** Levels the four columns 14, 5, 7, 14 the way a walk does: 11 taps. */
const LEVEL_TAPS = [0, 1, 1, 1, 1, 0, 3, 1, 2, 2, 2];

describe('the scene « marks » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the board for a target of ${props.goal}, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Égalise ses quatre colonnes', done: 'flat' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="marks"');
        expect(html).toContain('YANIS · NOTES');
        expect(html).toContain('data-tl-heights="14,5,7,14"');
        expect(html).toContain('contrôle ×2');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('fits the scale, the columns and the pupil inside the board', () => {
    const k = marksNumbers(VARIANTS[0]);
    expect(566 - k.max * 19).toBeGreaterThan(150); // the top of a 20 stays under the typing panel
    expect(colX(3) + 40).toBeLessThan(twinX(4, 0));
    expect(twinX(4, 1) + 40).toBeLessThan(362); // the pupil stands beside the twin columns
  });

  it('reads a level as he reads it', () => {
    expect(frLevel(10)).toBe('10');
    expect(frLevel(64 / 6)).toBe('≈ 10,7');
    expect(levelOf([14, 5, 7, 14], null, 2)).toBe(10);
    expect(levelOf([14, 5, 7, 14], 13, 2)).toBe(11);
  });
});

describe('the scene « marks » — actions', () => {
  it('reads its numbers from its settings, never its own', async () => {
    const { scene } = make({ marks: [8, 12], coef: 3, goal: '9', max: 20 });
    expect(scene.numbers).toMatchObject({ marks: [8, 12], coef: 3, goal: 9 });
    await scene.do('set', { x: 10 });
    expect(scene.view().level).toBe(10); // (8 + 12 + 3 × 10) ÷ 5
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { n: 0, twin: false }],
      ['put', { i: 0 }],
      ['put', { i: 1 }],
      ['put', { i: 2 }],
      ['put', { i: 3 }],
      ['twin', { on: true }],
      ['goal', { on: true }],
      ['mean', { on: true }],
      ['move', { from: 0, to: 1 }],
      ['restore', {}],
      ['flat', {}],
      ['set', { x: 12 }],
      ['mark', { what: 'twin', on: true }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v.cols).toEqual([10, 10, 10, 10]);
      expect(v).toMatchObject({ shown: 4, twin: true, goal: true, mean: true, x: 12 });
      expect(v.level).toBeCloseTo(64 / 6);
      expect(v.marks.twin).toBe(true);
    }
  });

  it('the yellow line follows the test’s mark, for the three variants', async () => {
    for (const t of GOALS) {
      const { scene } = make(VARIANTS[t - 11]);
      await scene.do('set', { x: 3 * t - 20 });
      expect(scene.view().level).toBe(t); // the minimum reaches the target exactly
      await scene.do('set', { x: 3 * t - 21 });
      expect(scene.view().level).toBeLessThan(t);
      await scene.do('set', { x: 2 * t - 10 }); // Sophie's first idea stays under
      expect(scene.view().level).toBeLessThan(t);
      await scene.do('set', { x: null });
      expect(scene.view().level).toBe(10);
    }
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the marks as they were, nothing lit', async () => {
    const { scene } = make();
    await scene.do('flat');
    await scene.do('set', { x: 15 });
    await scene.do('goal', { on: true });
    await scene.do('mark', { what: 'cols', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ cols: [14, 5, 7, 14], x: null, goal: false, mean: false, mode: null, marks: {} });
  });
});

describe('the scene « marks » — his gestures', () => {
  it('act level: a tap lifts a column, a tap on a lower one moves a block; uphill is refused; resolves when level', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('level', { right: 'ok', say: { uphill: 'up' } }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('level');
    scene.tap(1); // the 5 is lifted
    scene.tap(0); // onto a 14: refused
    expect(c.say).toHaveBeenLastCalledWith('up', 'bad');
    expect(scene.view().cols).toEqual([14, 5, 7, 14]);
    scene.tap(1); // put down again
    expect(scene.view().sel).toBe(null);
    for (const i of LEVEL_TAPS) scene.tap(i);
    expect(scene.view().cols).toEqual([10, 10, 10, 10]);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    scene.tap(0);
    expect(scene.view().sel).toBe(null); // over: taps do nothing
  });

  it('act target: HIS height is drawn, low and high hear about it, the target resolves', async () => {
    for (const t of GOALS) {
      const { scene } = make(VARIANTS[t - 11]);
      const c = ctx();
      const p = scene.act('target', { answer: t, low: 'low', high: 'high', right: 'ok' }, c);
      scene.tick(t - 2);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      expect(scene.view().goalAt).toBe(t - 2);
      scene.tick(t + 3);
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      expect(await settled(p)).toBe(false);
      scene.tick(t);
      expect(await settled(p)).toBe(true);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(scene.view()).toMatchObject({ goal: true, goalAt: t, mode: null });
    }
  });

  it('act mark: he types, poses; the twin columns take it; low / high / right as the level says', async () => {
    for (const t of GOALS) {
      const { scene } = make(VARIANTS[t - 11]);
      const c = ctx();
      const answer = 3 * t - 20;
      const p = scene.act('mark', { answer, low: 'low', high: 'high', right: 'ok' }, c);
      scene.typing('2a5'); // only digits stay
      expect(scene.view().typed).toBe('25');
      scene.pose(); // 25 > 20: not posed
      expect(scene.view().x).toBe(null);
      scene.typing(String(answer - 1));
      scene.pose();
      await settled(p);
      expect(scene.view().x).toBe(answer - 1);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      scene.typing(String(answer + 1));
      scene.pose();
      await settled(p);
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      scene.typing(String(answer));
      scene.pose();
      expect(await settled(p)).toBe(true);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(scene.view()).toMatchObject({ x: answer, mean: true, mode: null, level: t });
    }
  });

  it('act mark without low / high: every other mark hears `wrong` (Sophie’s note must be typed)', async () => {
    const { scene } = make(VARIANTS[1]);
    const c = ctx();
    const p = scene.act('mark', { answer: 14, wrong: 'no', right: 'ok' }, c);
    scene.typing('16');
    scene.pose();
    await settled(p);
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    scene.typing('14');
    scene.pose();
    expect(await settled(p)).toBe(true);
    expect(scene.view().level).toBeLessThan(12);
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('level', {});
    expect(scene.view().cols).toEqual([10, 10, 10, 10]);
    await scene.settle('target', { answer: 13 });
    expect(scene.view()).toMatchObject({ goal: true, goalAt: 13 });
    await scene.settle('mark', { answer: 19 });
    expect(scene.view()).toMatchObject({ x: 19, mean: true, mode: null, level: 13 });
  });

  it('the sandbox levels freely and says when it is level; restore puts the marks back', async () => {
    const { scene } = make();
    const flat = vi.fn();
    const refuse = vi.fn();
    scene.tap(0);
    expect(scene.view().sel).toBe(null); // no sandbox, no act: nothing
    scene.free(true, { flat, refuse });
    scene.tap(2);
    scene.tap(3);
    expect(refuse).toHaveBeenCalledTimes(1);
    scene.tap(2);
    for (const i of LEVEL_TAPS) scene.tap(i);
    expect(flat).toHaveBeenCalledTimes(1);
    expect(scene.view().flat).toBe(true);
    expect(scene.view().x).toBe(null); // the sandbox never sets the test's mark
    await scene.do('restore');
    expect(scene.view().cols).toEqual([14, 5, 7, 14]);
    scene.free(false);
    scene.tap(0);
    expect(scene.view().sel).toBe(null);
  });
});
