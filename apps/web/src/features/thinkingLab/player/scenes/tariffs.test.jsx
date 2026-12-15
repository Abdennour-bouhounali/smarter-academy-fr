// The scene family « tariffs » (scenes/tariffs.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « La salle d'escalade »,
// and the scene's behaviour — every action, the acts, settle, stop — on its React-free core `createTariffs`, the very
// object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createTariffs, tariffNumbers } from './tariffs';

const VARIANTS = [30, 33, 36].map((c) => ({ card: String(c), a: 9, b: 6, wall: 14, name: 'Le Vertige', who: 'Lina' }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createTariffs({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « tariffs » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the gym for a card of ${props.card} €, with and without the sandbox`, () => {
      for (const sandbox of [null, { entries: 3, title: 'Joue les trois premières entrées', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="tariffs"');
        expect(html).toContain('LE VERTIGE');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('fits the highest column of each variant under the controls', () => {
    for (const props of VARIANTS) {
      const k = tariffNumbers(props);
      expect(k.maxN).toBeGreaterThan(k.card / 3 + 1); // the answer can be shown and touched
      expect(k.a * k.maxN * k.ppe).toBeLessThanOrEqual(556 - 180);
      expect(k.b * k.ppe).toBeGreaterThanOrEqual(14); // a brick of B still holds its « 6 € »
    }
  });
});

describe('the scene « tariffs » — actions', () => {
  it('reads its numbers from its settings, never its own', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', { n: 4 });
      expect(scene.view().pa).toBe(36);
      expect(scene.view().pb).toBe(Number(props.card) + 24);
    }
    const { scene } = make({ card: 20, a: 5, b: 3 });
    await scene.do('reset', { n: 2 });
    expect(scene.view()).toMatchObject({ pa: 10, pb: 26 });
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { n: 2, card: false }],
      ['put', { what: 'a' }],
      ['put', { what: 'card' }],
      ['put', { what: 'b' }],
      ['enter', {}],
      ['to', { n: 5 }],
      ['to', { n: 1 }],
      ['mark', { what: 'wall', on: true }],
      ['aside', { on: true }],
      ['gap', { on: true }],
      ['data', { n: 3 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v.na).toBe(1);
      expect(v.marks.wall).toBe(true);
      expect(v.aside && v.gap).toBe(true);
      expect(v.data).toBe(3);
    }
  });

  it('enter adds one entry to both columns; put builds the telling piece by piece', async () => {
    const { scene, fx } = make();
    await scene.do('reset', { n: 0, card: false });
    await scene.do('put', { what: 'a' });
    expect(scene.view()).toMatchObject({ na: 1, nb: 0, pa: 9, pb: 0 });
    await scene.do('put', { what: 'card' });
    await scene.do('put', { what: 'b' });
    expect(scene.view()).toMatchObject({ na: 1, nb: 1, pb: 36 });
    await scene.do('enter');
    expect(scene.view()).toMatchObject({ na: 2, nb: 2, pa: 18, pb: 42 });
    expect(fx).toHaveBeenCalled();
    await scene.do('enter', { instant: true });
    expect(scene.view().na).toBe(3);
  });

  it('resolves an unknown action quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves an empty gym with the card, marks off', async () => {
    const { scene } = make();
    await scene.do('reset', { n: 7 });
    await scene.do('gap', { on: true });
    await scene.do('mark', { what: 'card', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ na: 0, nb: 0, card: true, gap: false, aside: false, marks: {}, pb: 30 });
  });
});

describe('the scene « tariffs » — his gestures', () => {
  it('act enter: waits for his presses, resolves on the last one asked', async () => {
    const { scene } = make();
    await scene.do('reset', { n: 4 });
    const c = ctx();
    const p = scene.act('enter', { upto: 6 }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('enter');
    expect(await settled(p)).toBe(false);
    await scene.press();
    expect(scene.view().na).toBe(5);
    expect(await settled(p)).toBe(false);
    await scene.press();
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ na: 6, mode: null });
    await scene.press(); // no more entries once it is over
    expect(scene.view().na).toBe(6);
  });

  it('act pick: a wrong number hears about HIS number and does not resolve; the right one resolves', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      const level = Number(props.card) / 3;
      const c = ctx();
      const args = { answer: level + 1, low: 'low', equal: 'eq', high: 'high', right: 'ok' };
      const p = scene.act('pick', args, c);
      scene.touch(level - 1);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      expect(scene.view().na).toBe(level - 1); // the columns show HIS number
      scene.touch(level);
      expect(c.say).toHaveBeenLastCalledWith('eq', 'bad');
      scene.touch(level + 2);
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      expect(c.hush).toHaveBeenCalledTimes(3);
      expect(await settled(p)).toBe(false);
      scene.touch(level + 1);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view().pb).toBeLessThan(scene.view().pa);
      scene.touch(1); // once found, a touch changes nothing
      expect(scene.view().na).toBe(level + 1);
    }
  });

  it('act pick: without an « equal » line, the level point hears « low »', async () => {
    const { scene } = make();
    const c = ctx();
    scene.act('pick', { answer: 11, low: 'low', high: 'high', right: 'ok' }, c);
    scene.touch(10);
    expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('enter', { upto: 6 });
    expect(scene.view()).toMatchObject({ na: 6, mode: null });
    await scene.settle('pick', { answer: 13 });
    expect(scene.view()).toMatchObject({ na: 13, pa: 117, pb: 114 });
  });

  it('the sandbox plays the first entries, no more', async () => {
    const { scene } = make();
    expect(await scene.more(3)).toBe(false);
    expect(await scene.more(3)).toBe(false);
    expect(await scene.more(3)).toBe(true);
    expect(await scene.more(3)).toBe(false);
    expect(scene.view().na).toBe(3);
  });
});
