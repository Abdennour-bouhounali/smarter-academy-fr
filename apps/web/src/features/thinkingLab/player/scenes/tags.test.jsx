// The scene family « tags » (scenes/tags.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « Les soldes du skate-shop »,
// and the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core `createTags`,
// the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createTags, tagsNumbers, fr, readCoef, GX, GY, W } from './tags';

const SECONDS = [10, 30, 40];
const VARIANTS = SECONDS.map((p) => ({ price: 200, first: 20, second: String(p), who: 'Léo' }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[1]) => {
  const fx = vi.fn();
  const scene = createTags({ props, onChange: () => {}, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
  return done;
};
/** What is left of the price, in % of the price of departure, after both discounts — by the content's own numbers. */
const left = (p) => (80 * (100 - p)) / 100;

describe('the scene « tags » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the shop window for a second discount of ${props.second} %, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Fais tomber la première démarque', done: 'cut1' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="tags"');
        expect(html).toContain('SKATE-SHOP · SOLDES');
        expect(html).toContain(`−${props.second} %`);
        expect(html).toContain('data-tl-left="100"');
        expect(html).toContain('1 carreau = 1 % du prix de départ = 2 €');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        expect(html.includes('data-tl-row="0"')).toBe(false); // no act: no row to tap (the sandbox switches its taps on once mounted)
      }
    });
  }

  it('fits the two bars side by side inside the board, above the typing panel', () => {
    expect(GX.main + 10 * 17).toBeLessThan(GX.cmp);
    expect(GX.cmp + 10 * 17).toBeLessThan(W - 10);
    expect(GY + 10 * 17 + 18).toBeLessThan(490); // the « reste » label above the legend, the legend above the panel (514)
  });

  it('reads a number and a typed coefficient as he writes them', () => {
    expect(fr(0.8)).toBe('0,8');
    expect(fr(144)).toBe('144');
    expect(fr(0.56 * 200)).toBe('112');
    expect(readCoef('0,8')).toBe(0.8);
    expect(readCoef('.75')).toBe(0.75);
    expect(readCoef('0.56')).toBe(0.56);
    expect(readCoef(',')).toBe(null);
    expect(readCoef('1,2,3')).toBe(null);
  });
});

describe('the scene « tags » — actions', () => {
  it('reads its numbers from its settings, never its own', () => {
    const k = tagsNumbers({ price: 300, first: 10, second: '50' });
    expect(k).toMatchObject({ price: 300, first: 10, second: 50, rows1: 1, cols2: 5, rowsAdd: 6 });
    expect(k.coef.total).toBeCloseTo(0.45);
    expect(k.added).toBeCloseTo(0.4);
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { grid: false, stickers: 0, leo: false }],
      ['grid', { on: true }],
      ['sticker', { n: 1, on: true }],
      ['sticker', { n: 2, on: true }],
      ['leo', { on: true }],
      ['cut', { n: 1 }],
      ['cut', { n: 2 }],
      ['added', {}],
      ['compare', { on: true }],
      ['mark', { what: 'band', on: true }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ grid: true, stickers: 2, leo: true, compare: true, left: 56, leftCmp: 50, now: 112 });
      expect(v.marks.band).toBe(true);
      // the animated cuts are seen falling; the instant ones are not
      expect(v.mainAt.some((a) => a > 0)).toBe(!instant);
      await scene.do('restore', { instant });
      expect(scene.view()).toMatchObject({ left: 100, leftCmp: 100, now: 200 });
    }
  });

  it('the shop’s two cuts leave what the content says, for the three variants; the idea leaves less cut', async () => {
    for (const p of SECONDS) {
      const { scene } = make(VARIANTS[SECONDS.indexOf(p)]);
      await scene.do('cut', { n: 1, instant: true });
      expect(scene.view()).toMatchObject({ left: 80, now: 160 });
      await scene.do('cut', { n: 2, instant: true });
      expect(scene.view().left).toBe(left(p));
      expect(scene.view().now).toBe(2 * left(p));
      // the second cut falls as columns cut short: (p/10) columns of 8 squares
      expect(scene.view().main.filter((c) => c === 2).length).toBe((8 * p) / 10);
      await scene.do('added', { instant: true });
      expect(scene.view().leftCmp).toBe(80 - p);
      expect(scene.view().leftCmp).toBeLessThan(scene.view().left); // the idea's bar loses more
      await scene.do('reset', { cuts: 2 });
      expect(scene.view().left).toBe(left(p));
    }
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('fly')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the window as it was, nothing lit', async () => {
    const { scene } = make();
    await scene.do('cut', { n: 2 });
    await scene.do('added');
    await scene.do('mark', { what: 'tag', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ left: 100, leftCmp: 100, compare: false, mode: null, marks: {}, tag: null });
  });
});

describe('the scene « tags » — his gestures', () => {
  it('act first: rows selected then cut; too few / too many hear about it and nothing falls', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('first', { right: 'ok', low: 'low', high: 'high', wrong: 'no' }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('first');
    scene.tap(4);
    scene.cutNow();
    expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
    expect(scene.view()).toMatchObject({ left: 100, verdict: 'low' });
    scene.tap(5);
    scene.tap(6);
    scene.cutNow();
    expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
    scene.tap(6); // a second touch lets a row go
    expect(scene.view().sel).toEqual([4, 5]);
    scene.cutNow();
    expect(await settled(p)).toBe(true);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(scene.view()).toMatchObject({ left: 80, now: 160, mode: null });
    scene.tap(0);
    expect(scene.view().sel).toEqual([]); // over: taps do nothing
  });

  it('act first without low / high: every wrong count hears `wrong`', async () => {
    const { scene } = make();
    const c = ctx();
    scene.act('first', { right: 'ok', wrong: 'no' }, c);
    scene.tap(0);
    scene.cutNow();
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
  });

  it('act second: columns of what remains; the band is smaller than the same share of the whole bar', async () => {
    for (const p of SECONDS) {
      const { scene } = make(VARIANTS[SECONDS.indexOf(p)]);
      const c = ctx();
      const done = scene.act('second', { right: 'ok', wrong: 'no' }, c);
      expect(scene.view().left).toBe(80); // the first discount is there before the second
      scene.tap(0);
      if (p !== 10) {
        scene.cutNow();
        expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
      }
      for (let col = 1; col < p / 10; col += 1) scene.tap(col);
      scene.cutNow();
      expect(await settled(done)).toBe(true);
      expect(scene.view().left).toBe(left(p));
      expect(100 - 20 - scene.view().left).toBeLessThan(p);
    }
  });

  it('act added: the idea’s bar loses the two percentages added at once', async () => {
    const { scene } = make(VARIANTS[2]);
    const c = ctx();
    const p = scene.act('added', { right: 'ok', wrong: 'no' }, c);
    expect(scene.view().compare).toBe(true);
    for (const r of [9, 8, 7, 6, 5]) scene.tap(r);
    scene.cutNow();
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    scene.tap(4);
    scene.cutNow();
    expect(await settled(p)).toBe(true);
    const v = scene.view();
    expect(v.leftCmp).toBe(40);
    expect(v.cmp.filter((x) => x === 1).length).toBe(20); // the first discount's share in coral, the rest in plum
    expect(v.left).toBe(100); // the shop's bar untouched
  });

  it('act coef: he types, poses; the tag shows what HIS number gives; cut / up / sum / wrong / right', async () => {
    const { scene } = make(VARIANTS[1]);
    const c = ctx();
    const p = scene.act('coef', { step: 'first', right: 'ok', wrong: 'no', say: { cut: 'cut', up: 'up' } }, c);
    scene.typing('0a,2');
    expect(scene.view().typed).toBe('0,2');
    scene.pose();
    await settled(p);
    expect(c.say).toHaveBeenLastCalledWith('cut', 'bad');
    expect(scene.view().now).toBe(40);
    scene.typing('1,2');
    scene.pose();
    expect(c.say).toHaveBeenLastCalledWith('up', 'bad');
    expect(scene.view().now).toBe(240);
    scene.typing('0,5');
    scene.pose();
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    scene.typing('0.8');
    scene.pose();
    expect(await settled(p)).toBe(true);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(scene.view()).toMatchObject({ now: 160, mode: null });

    const second = scene.act('coef', { step: 'second', right: 'ok2', wrong: 'no' }, c);
    scene.typing('0,7');
    scene.pose();
    expect(await settled(second)).toBe(true);
    expect(scene.view().now).toBe(112); // 160 × 0,7

    for (const q of SECONDS) {
      const t = make(VARIANTS[SECONDS.indexOf(q)]);
      const c2 = ctx();
      const total = t.scene.act('coef', { step: 'total', right: 'ok', wrong: 'no', say: { sum: 'sum', cut: 'cut', up: 'up' } }, c2);
      t.scene.typing(fr((80 - q) / 100)); // the idea's coefficient
      t.scene.pose();
      expect(c2.say).toHaveBeenLastCalledWith('sum', 'bad');
      t.scene.typing(fr(left(q) / 100));
      t.scene.pose();
      expect(await settled(total)).toBe(true);
      expect(t.scene.view().now).toBeCloseTo(2 * left(q));
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('added', {});
    expect(scene.view()).toMatchObject({ compare: true, leftCmp: 40 });
    await scene.settle('first', {});
    expect(scene.view().left).toBe(80);
    await scene.settle('second', {});
    expect(scene.view().left).toBe(48);
    await scene.settle('coef', { step: 'total' });
    expect(scene.view().now).toBeCloseTo(96);
    expect(scene.view().mainAt.every((a) => a === 0)).toBe(true); // settled: nothing seen falling
  });

  it('the sandbox makes rows fall one tap each; done at the first discount, over past it; restore makes it whole', async () => {
    const { scene } = make();
    const done = vi.fn();
    const over = vi.fn();
    scene.tap(0);
    expect(scene.view().left).toBe(100); // no sandbox, no act: nothing
    scene.free(true, { done, over });
    scene.tap(3);
    scene.tap(3); // a row already fallen: nothing
    expect(scene.view().left).toBe(90);
    scene.tap(7);
    expect(done).toHaveBeenCalledTimes(1);
    expect(scene.view()).toMatchObject({ left: 80, now: 160 });
    scene.tap(1);
    expect(over).toHaveBeenCalledTimes(1);
    expect(scene.view().compare).toBe(false); // the sandbox never shows the idea, nor the second discount
    expect(scene.view().main.some((x) => x === 2)).toBe(false);
    await scene.do('restore');
    expect(scene.view().left).toBe(100);
    scene.free(false);
    scene.tap(0);
    expect(scene.view().left).toBe(100);
  });
});
