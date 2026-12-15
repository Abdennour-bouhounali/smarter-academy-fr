// The scene family « circle » (scenes/circle.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « Les poignées de main »,
// and the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core
// `createCircle`, the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createCircle, circleNumbers, pairs, allPairs, keyOf, seat } from './circle';

const VARIANTS = [6, 7, 8].map((n) => ({ n: String(n), club: 'Le club d’astronomie' }));
const SANDBOX = { members: 4, title: 'Un petit club de 4', done: 'stop', twice: 'twice' };
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const fx = vi.fn();
  const scene = createCircle({ props, onChange: () => {}, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
  return done;
};
/** He ties the newest member (0-based `m - 1`) to every old one. */
const tieNewcomer = (scene) => {
  const m = scene.view().m;
  for (let i = 0; i < m - 1; i += 1) scene.link(m - 1, i);
};

describe('the scene « circle » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the club of ${props.n} members, with and without the sandbox`, () => {
      for (const sandbox of [null, SANDBOX]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="circle"');
        expect(html).toContain('LE CLUB D’ASTRONOMIE');
        expect(html).toContain(`data-tl-member="${props.n}"`);
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('seats every member inside the box, apart enough to be touched, above the table', () => {
    for (const m of [2, 4, 5, 6, 7, 8]) {
      const spots = Array.from({ length: m }, (_, i) => seat(i, m));
      for (const p of spots) {
        expect(p.x).toBeGreaterThan(40);
        expect(p.x).toBeLessThan(356);
        expect(p.y - 30).toBeGreaterThan(48); // under the plate and the counter
        expect(p.y + 34).toBeLessThan(430); // above the newcomer's button and the table
      }
      for (let i = 0; i < m; i += 1) for (let j = i + 1; j < m; j += 1) expect(Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y)).toBeGreaterThan(60);
    }
  });

  it('counts the pairs as a club grows', () => {
    expect([2, 3, 4, 5, 6, 7, 8].map(pairs)).toEqual([1, 3, 6, 10, 15, 21, 28]);
    for (const m of [2, 5, 8]) expect(new Set(allPairs(m)).size).toBe(pairs(m));
    expect(keyOf(3, 1)).toBe('1-3');
    expect(circleNumbers({ n: '7' }).n).toBe(7);
  });
});

describe('the scene « circle » — actions', () => {
  it('reads its numbers from its settings, never its own', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset');
      expect(scene.view().m).toBe(Number(props.n));
      await scene.do('reset', { m: props.n, strings: 'old' });
      expect(scene.view()).toMatchObject({ newest: Number(props.n) - 1, count: pairs(Number(props.n) - 1) });
    }
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { m: 6 }],
      ['tie', { a: 1, b: 2 }],
      ['tie', { a: 1, b: 3 }],
      ['mark', { what: 'members', on: true }],
      ['double', { on: true }],
      ['halve', {}],
      ['table', { to: 6, upto: 5 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ m: 6, double: false, count: 15, drawing: false, halving: false });
      expect(v.marks.members).toBe(true);
      expect(v.table).toEqual({ to: 6, vals: { 2: 1, 3: 3, 4: 6, 5: 10 } });
    }
  });

  it('tie adds a string once; double shows two per pair; halve brings back one', async () => {
    const { scene, fx } = make({ n: 7 });
    await scene.do('reset');
    await scene.do('tie', { a: 2, b: 5 });
    await scene.do('tie', { a: 5, b: 2 });
    await scene.do('tie', { a: 3, b: 3 });
    await scene.do('tie', { a: 1, b: 9 });
    expect(scene.view().links).toEqual(['1-4']);
    expect(fx).toHaveBeenCalledWith('up');
    await scene.do('double', { on: true });
    expect(scene.view()).toMatchObject({ double: true, count: 21 });
    await scene.do('halve');
    expect(scene.view()).toMatchObject({ double: false, count: 21 });
  });

  it('resolves an unknown action quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('data', { n: 1 })).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the n members, no string, nothing marked', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.do('reset', { m: 3, strings: 'all' });
    await scene.do('table', { to: 5, upto: 3 });
    await scene.do('double', { on: true });
    await scene.do('mark', { what: 'counter', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ m: 8, count: 0, double: false, table: null, marks: {}, mode: null, newest: null });
  });
});

describe('the scene « circle » — his gestures', () => {
  it('act tie: a drag or two taps ties; a pair tied again hears « twice »; resolves on the last string', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('tie', { m: 3, say: { twice: 'twice' } }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view()).toMatchObject({ m: 3, mode: 'tie', count: 0 });
    expect(scene.link(0, 1)).toBe(true); // a drag from n°1 to n°2
    expect(scene.link(1, 0)).toBe(false); // the same pair, the other way
    expect(c.say).toHaveBeenLastCalledWith('twice', 'bad');
    expect(scene.view().refused).toBe('0-1');
    expect(scene.link(2, 2)).toBe(false); // a member on himself: nothing
    expect(scene.view().count).toBe(1);
    scene.tap(0); // two taps: n°1, then n°3
    expect(scene.view().armed).toBe(0);
    scene.tap(2);
    expect(scene.view()).toMatchObject({ armed: null, count: 2 });
    expect(await settled(p)).toBe(false);
    scene.link(2, 1);
    expect(await settled(p)).toBe(true);
    expect(scene.view().mode).toBe(null);
    expect(scene.link(0, 2)).toBe(false); // over: nothing more
    expect(c.hush).toHaveBeenCalled();
  });

  it('act tie with preset « old »: the newcomer is coral, his strings only; the table writes his count', async () => {
    for (const props of VARIANTS) {
      const n = Number(props.n);
      const { scene } = make(props);
      await scene.do('reset', { m: n, strings: 'old' });
      await scene.do('table', { to: n, upto: n - 1 });
      const c = ctx();
      const p = scene.act('tie', { m: n, preset: 'old', say: { twice: 'twice' } }, c);
      expect(scene.view()).toMatchObject({ newest: n - 1, count: pairs(n - 1) });
      scene.link(0, 1); // two old members: already linked
      expect(c.say).toHaveBeenLastCalledWith('twice', 'bad');
      tieNewcomer(scene);
      expect(await settled(p)).toBe(true);
      expect(scene.view().count).toBe(pairs(n));
      expect(scene.view().table.vals[n]).toBe(pairs(n));
    }
  });

  it('act grow: from 1 member to 5, he lets each newcomer in and ties him; the table fills 1, 3, 6, 10', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('grow', { from: 1, to: 5, say: { twice: 'twice' } }, c);
    expect(scene.view()).toMatchObject({ m: 1, mode: 'grow', canGrow: true, count: 0 });
    scene.link(0, 0);
    expect(scene.view().count).toBe(0);
    for (const m of [2, 3, 4, 5]) {
      scene.newcomer();
      expect(scene.view()).toMatchObject({ m, newest: m - 1, canGrow: false });
      scene.newcomer(); // no second newcomer before his strings are tied
      expect(scene.view().m).toBe(m);
      if (m >= 3) {
        scene.link(0, 1); // two old members: already linked
        expect(c.say).toHaveBeenLastCalledWith('twice', 'bad');
      }
      tieNewcomer(scene);
      expect(scene.view().table.vals[m]).toBe(pairs(m));
      if (m < 5) expect(await settled(p)).toBe(false);
    }
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ m: 5, count: 10, mode: null, table: { to: 5, vals: { 2: 1, 3: 3, 4: 6, 5: 10 } } });
  });

  it('act ends: a member touched hears « miss »; a string touched lights its pair, says « seen » to its end, resolves', async () => {
    for (const props of VARIANTS) {
      const n = Number(props.n);
      const { scene } = make(props);
      await scene.do('reset');
      let finish;
      const c = ctx();
      c.say = vi.fn((id) => (id === 'seen' ? new Promise((r) => (finish = r)) : Promise.resolve()));
      const p = scene.act('ends', { say: { seen: 'seen', miss: 'miss' } }, c);
      expect(scene.view()).toMatchObject({ double: true, mode: 'ends', count: pairs(n) });
      scene.tap(2);
      expect(c.say).toHaveBeenLastCalledWith('miss', 'bad');
      scene.touchString('2-4');
      expect(scene.view().touched).toBe('2-4');
      expect(c.say).toHaveBeenLastCalledWith('seen', 'good');
      expect(await settled(p)).toBe(false); // the voice is not cut by a step
      finish();
      expect(await settled(p)).toBe(true);
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[1]);
    await scene.settle('grow', { from: 1, to: 5 });
    expect(scene.view()).toMatchObject({ m: 5, count: 10, mode: null, table: { vals: { 2: 1, 3: 3, 4: 6, 5: 10 } } });
    await scene.settle('ends', {});
    expect(scene.view()).toMatchObject({ double: true, touched: '0-1' });
    await scene.do('table', { to: 7, upto: 6 });
    await scene.settle('tie', { m: 7, preset: 'old' });
    expect(scene.view()).toMatchObject({ m: 7, count: 21, double: false, newest: null });
    expect(scene.view().table.vals[7]).toBe(21);
  });

  it('the sandbox: a small club tied freely; « done » once every pair is tied, « twice » on a pair again', async () => {
    const { scene } = make();
    const say = vi.fn(() => Promise.resolve());
    scene.free(4, { say, hush: vi.fn(), done: 'stop', twice: 'twice' });
    expect(scene.view()).toMatchObject({ m: 4, mode: 'free', count: 0 });
    for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3]]) scene.link(a, b);
    expect(say).not.toHaveBeenCalledWith('stop');
    scene.link(2, 1);
    expect(say).toHaveBeenLastCalledWith('twice', 'bad');
    scene.link(2, 3);
    expect(say).toHaveBeenLastCalledWith('stop');
    expect(scene.view()).toMatchObject({ count: 6, done: true, mode: 'free' });
    scene.free(4, { say });
    expect(scene.view().count).toBe(0);
  });
});
