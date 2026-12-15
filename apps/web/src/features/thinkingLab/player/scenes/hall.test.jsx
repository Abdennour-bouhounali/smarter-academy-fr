// The scene family « hall » (scenes/hall.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « Le concert du collège »,
// and the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core `createHall`,
// the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createHall, hallNumbers, seatBox, frEuros, tillOf, W } from './hall';

const TAKINGS = [840, 924, 1008];
const VARIANTS = TAKINGS.map((r) => ({ title: 'Salle des fêtes', seats: 150, rows: 10, low: 5, high: 7, lowName: 'élève', highName: 'adulte', takings: String(r) }));
const ADULTS = (r) => (r - 750) / 2;
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const fx = vi.fn();
  const scene = createHall({ props, onChange: () => {}, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const flush = async () => {
  for (let i = 0; i < 300; i += 1) await Promise.resolve();
};
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  await flush();
  return done;
};

describe('the scene « hall » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the hall for takings of ${props.takings} €, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Fais passer quelques places au tarif adulte', seats: 6, done: 'free' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="hall"');
        expect(html).toContain('Salle des fêtes · 150 places');
        expect(html).toContain('élève · 5 €');
        expect(html).toContain('adulte · 7 €');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('fits the 150 seats between the stage and the desk, inside the hall', () => {
    const k = hallNumbers(VARIANTS[0]);
    expect(k).toMatchObject({ seats: 150, rows: 10, cols: 15, diff: 2 });
    const first = seatBox(k, 0);
    const last = seatBox(k, 149);
    expect(first.y).toBeGreaterThan(84); // under the stage
    expect(last.y + last.h).toBeLessThan(306); // above the caption and the desk
    expect(first.x).toBeGreaterThan(0);
    expect(last.x + last.w).toBeLessThan(W);
    expect(first.w).toBeGreaterThan(14); // a seat big enough to touch
  });

  it('reads amounts as he reads them', () => {
    expect(frEuros(750)).toBe('750');
    expect(frEuros(1050)).toBe('1 050');
    expect(frEuros(-60)).toBe('−60');
    const k = hallNumbers(VARIANTS[0]);
    expect(tillOf(k, 150, 0)).toBe(750);
    expect(tillOf(k, 150, 150)).toBe(1050);
  });
});

describe('the scene « hall » — actions', () => {
  it('reads its numbers from its settings, never its own', async () => {
    const { scene } = make({ seats: 40, rows: 4, low: 3, high: 8, takings: '200' });
    expect(scene.numbers).toMatchObject({ seats: 40, cols: 10, low: 3, high: 8, diff: 5, takings: 200 });
    await scene.do('reset', { sold: 40 });
    await scene.do('set', { hi: 4 });
    expect(scene.view().value).toBe(36 * 3 + 4 * 8);
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { sold: 0 }],
      ['sell', { to: 150 }],
      ['goal', { on: true }],
      ['mark', { what: 'seats', on: true }],
      ['all', { price: 'high' }],
      ['all', { price: 'low' }],
      ['gap', { on: true }],
      ['switch', { n: 4 }],
      ['set', { hi: 30 }],
      ['hide', {}],
      ['till', { on: true }],
      ['set', { hi: 12 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ sold: 150, known: true, till: true, goal: true, gap: true, hiCount: 12, lowCount: 138, value: 750 + 24, gapValue: 840 - 774, busy: false });
      expect(v.marks.seats).toBe(true);
    }
  });

  it('sells row by row, the prices unknown, the till silent', async () => {
    const { scene, fx } = make();
    await scene.do('reset', { sold: 0 });
    await scene.do('sell', { to: 150 });
    expect(fx.mock.calls.filter(([n]) => n === 'tap')).toHaveLength(10);
    expect(scene.view()).toMatchObject({ sold: 150, known: false, value: null, hiCount: 0 });
  });

  it('the till follows the seats, for the three variants: the answer meets the receipt, the half-and-half does not', async () => {
    for (const r of TAKINGS) {
      const { scene } = make(VARIANTS[TAKINGS.indexOf(r)]);
      await scene.do('reset', { sold: 150, goal: true });
      await scene.do('all', { price: 'low' });
      expect(scene.view().value).toBe(750);
      await scene.do('set', { hi: ADULTS(r) });
      expect(scene.view()).toMatchObject({ value: r, gapValue: 0, hiCount: ADULTS(r), lowCount: 150 - ADULTS(r) });
      await scene.do('set', { hi: 75 });
      expect(scene.view().value).toBe(900);
      expect(scene.view().value).not.toBe(r);
      await scene.do('set', { hi: ADULTS(r) - 1 });
      expect(scene.view().value).toBe(r - 2);
    }
  });

  it('the front seats switch first, the back ones go back first; the gain floats by the difference', async () => {
    const { scene } = make();
    await scene.do('reset', { sold: 150, known: true });
    await scene.do('set', { hi: 3 });
    expect(scene.view().hi.slice(0, 4)).toEqual([true, true, true, false]);
    await scene.do('switch', { n: 1 });
    expect(scene.view().gain.v).toBe(2);
    await scene.do('set', { hi: 2 });
    expect(scene.view().hi.slice(0, 4)).toEqual([true, true, false, false]);
    expect(scene.view().gain.v).toBe(-2); // two steps of one seat each: the last one floats
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('dance')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the hall empty, nothing lit', async () => {
    const { scene } = make();
    await scene.do('sell', { to: 150, instant: true });
    await scene.do('all', { price: 'high', instant: true });
    await scene.do('goal', { on: true });
    await scene.do('mark', { what: 'till', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ sold: 0, known: false, hiCount: 0, till: false, goal: false, gap: false, mode: null, marks: {} });
  });
});

describe('the scene « hall » — his gestures', () => {
  it('act all: the wrong price fills the hall and hears its own line; the right one resolves', async () => {
    const { scene } = make();
    await scene.do('reset', { sold: 150, goal: true });
    const c = ctx();
    const p = scene.act('all', { answer: 'low', say: { high: 'toohigh' }, right: 'ok' }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('all');
    scene.pick('high');
    await flush();
    expect(scene.view()).toMatchObject({ value: 1050, hiCount: 150 });
    expect(c.say).toHaveBeenLastCalledWith('toohigh', 'bad');
    expect(await settled(p)).toBe(false);
    scene.pick('low');
    expect(await settled(p)).toBe(true);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(scene.view()).toMatchObject({ value: 750, mode: null, gapValue: 90 });
  });

  it('act one: a high seat is refused, three low seats switch, the till rises by 2 € each', async () => {
    const { scene } = make();
    await scene.do('reset', { sold: 150, known: true, till: true, hi: 1 });
    const c = ctx();
    const p = scene.act('one', { count: 3, right: 'ok', say: { again: 'again' } }, c);
    scene.tap(0); // already high
    await flush();
    expect(c.say).toHaveBeenLastCalledWith('again', 'bad');
    expect(scene.view().value).toBe(752);
    scene.tap(40);
    scene.tap(41);
    expect(scene.view()).toMatchObject({ value: 756, done: 2 });
    expect(await settled(p)).toBe(false);
    scene.tap(149);
    expect(await settled(p)).toBe(true);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(scene.view()).toMatchObject({ value: 758, hiCount: 4, mode: null });
    scene.tap(100);
    expect(scene.view().hiCount).toBe(4); // over: taps do nothing
  });

  it('act block: he types, poses; the prices show, the seats switch; low / high / right as the till says', async () => {
    for (const r of TAKINGS) {
      const { scene } = make(VARIANTS[TAKINGS.indexOf(r)]);
      await scene.do('reset', { sold: 150, goal: true });
      const c = ctx();
      const answer = ADULTS(r);
      const p = scene.act('block', { answer: String(answer), low: 'low', high: 'high', right: 'ok' }, c);
      expect(scene.view().known).toBe(false); // nothing shown before his number
      scene.typing('1a5x9'); // only digits stay, three at most
      expect(scene.view().typed).toBe('159');
      scene.pose(); // 159 > 150: not posed
      await flush();
      expect(scene.view().known).toBe(false);
      scene.typing(String(answer - 1));
      scene.pose();
      await flush();
      expect(scene.view()).toMatchObject({ known: true, value: r - 2 });
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      scene.typing(String(answer + 3));
      scene.pose();
      await flush();
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      scene.typing(String(answer));
      scene.pose();
      expect(await settled(p)).toBe(true);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(scene.view()).toMatchObject({ value: r, gapValue: 0, mode: null });
    }
  });

  it('act block without low / high: Sophie’s half-and-half must be typed, and the till refutes it', async () => {
    const { scene } = make(VARIANTS[1]);
    await scene.do('reset', { sold: 150, goal: true });
    const c = ctx();
    const p = scene.act('block', { answer: 75, wrong: 'no', right: 'ok' }, c);
    scene.typing('70');
    scene.pose();
    await flush();
    expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
    scene.typing('75');
    scene.pose();
    expect(await settled(p)).toBe(true);
    expect(scene.view().value).toBe(900);
    expect(scene.view().gapValue).toBe(24);
  });

  it('settle leaves the hall as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.do('reset', { sold: 150, goal: true });
    await scene.settle('all', { answer: 'low' });
    expect(scene.view()).toMatchObject({ known: true, till: true, value: 750 });
    await scene.settle('one', { count: 3 });
    expect(scene.view().value).toBe(756);
    await scene.settle('block', { answer: '129' });
    expect(scene.view()).toMatchObject({ value: 1008, gapValue: 0, mode: null });
  });

  it('the sandbox: the full hall at the low price, six seats to switch, then done; « ↺ » gives them back', async () => {
    const { scene } = make();
    const done = vi.fn();
    const refuse = vi.fn();
    scene.tap(0);
    expect(scene.view().hiCount).toBe(0); // no sandbox, no act: nothing
    scene.free(true, { max: 6, done, refuse });
    expect(scene.view()).toMatchObject({ sold: 150, known: true, goal: true, value: 750, freeLeft: 6 });
    scene.tap(5);
    scene.tap(5);
    expect(refuse).toHaveBeenLastCalledWith('again');
    for (const i of [20, 30, 40, 50, 60]) scene.tap(i);
    expect(done).toHaveBeenCalledTimes(1);
    expect(scene.view()).toMatchObject({ value: 762, freeLeft: 0 });
    scene.tap(70);
    expect(refuse).toHaveBeenLastCalledWith('spent');
    expect(scene.view().value).toBe(762); // never more than six: never the answer
    scene.restore();
    expect(scene.view()).toMatchObject({ value: 750, freeLeft: 6 });
    scene.free(false);
    scene.tap(0);
    expect(scene.view().hiCount).toBe(0);
  });
});
