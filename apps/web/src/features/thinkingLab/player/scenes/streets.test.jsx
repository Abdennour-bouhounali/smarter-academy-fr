// The scene family « streets » (scenes/streets.jsx). No DOM environment for vitest here (no jsdom): the drawing is
// checked by a server render for the three variants of « Les chemins du quartier », and the behaviour — every
// action, the acts, settle, stop — on its React-free core `createStreets`, the very object the component's ref hands
// to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createStreets, streetNumbers, allPaths, waysTable, jumbleOf, pathPoints } from './streets';

const VARIANTS = [2, 3, 4].map((r) => ({ c: 3, r: String(r), from: 'boulangerie', to: 'école' }));
const ANSWERS = { 2: 10, 3: 20, 4: 35 };
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createStreets({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
  return done;
};
const flush = async () => {
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
};
/** He traces a word, crossing after crossing. */
const trace = async (scene, word) => {
  for (const [i, j] of pathPoints(word).slice(1)) scene.touch(i, j);
  await flush();
};
const SAY = { dup: 'dup', back: 'back', far: 'far' };
const FILL = { side: 'side', west: 'west', south: 'south', one: 'one', both: 'both', first: 'first' };

describe('the scene « streets » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the district 3 × ${props.r}, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Un seul pâté de maisons', done: 'stop', dup: 'd', back: 'b', far: 'f' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="streets"');
        expect(html).toContain('LE QUARTIER');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }

  it('fits each district between the strip and the bottom of the box', () => {
    for (const props of VARIANTS) {
      const k = streetNumbers(props);
      expect(k.x0 - 46).toBeGreaterThanOrEqual(8); // the bakery
      expect(k.x0 + k.c * k.s + 46).toBeLessThanOrEqual(396); // the school
      expect(k.y0 - k.r * k.s - 70).toBeGreaterThanOrEqual(150); // the school's flag stays under the strip
      expect(k.y0 + 54).toBeLessThanOrEqual(632); // the bakery's name
      expect(k.s).toBeGreaterThanOrEqual(80); // a crossing is easy to touch
    }
  });
});

describe('the scene « streets » — its counts', () => {
  it('enumerates the paths and agrees with its badges for the three variants', () => {
    for (const props of VARIANTS) {
      const r = Number(props.r);
      const all = allPaths(3, r);
      expect(all.length).toBe(ANSWERS[r]);
      expect(new Set(all).size).toBe(all.length);
      expect(waysTable(3, r)[`3,${r}`]).toBe(ANSWERS[r]);
      expect(streetNumbers(props).total).toBe(ANSWERS[r]);
    }
  });

  it('Sophie’s list has eight paths, six different, two of them twice', () => {
    for (const props of VARIANTS) {
      const list = jumbleOf(3, Number(props.r));
      expect(list).toHaveLength(8);
      expect(new Set(list).size).toBe(6);
    }
  });
});

describe('the scene « streets » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', {}],
      ['data', { n: 3 }],
      ['mark', { what: 'from', on: true }],
      ['show', { path: 'east-first', keep: true }],
      ['show', { path: 'north-first', keep: true }],
      ['show', { path: 'zigzag' }],
      ['jumble', {}],
      ['dups', { on: true }],
      ['badges', { on: true, fill: 'border' }],
      ['sum', { at: '1,1' }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v.data).toBe(3);
      expect(v.kept).toHaveLength(8);
      expect(v.distinct).toBe(6);
      expect(v.dups).toBe(true);
      expect(v.badges['3,0']).toMatchObject({ v: 1, state: 'given' });
      expect(v.badges['1,1']).toBeUndefined();
      expect(v.arrows).toBe('1,1');
      expect(v.path).toBeNull(); // Sophie's list starts on a clean district
    }
  });

  it('show keeps a path in the strip only when asked', async () => {
    const { scene } = make();
    await scene.do('show', { path: 'east-first' });
    expect(scene.view().kept).toEqual([]);
    await scene.do('show', { path: 'EENEN', keep: true });
    expect(scene.view().kept).toEqual(['EENEN']);
    await scene.do('show', { path: 'zigzag' });
    expect(scene.view().path.at(-1)).toEqual([3, 2]);
    expect(scene.view().path).toHaveLength(6);
  });

  it('badges all: every crossing holds its number of paths', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('badges', { on: true, fill: 'all' });
      const r = Number(props.r);
      expect(scene.view().badges[`3,${r}`].v).toBe(ANSWERS[r]);
      expect(scene.view().filled).toBe(4 * (r + 1));
    }
  });

  it('resolves an unknown action quietly, and stop empties the district', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
    await scene.do('jumble', { instant: true });
    await scene.do('badges', { on: true, fill: 'all' });
    await scene.do('mark', { what: 'goal', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ kept: [], badges: null, marks: {}, path: null, mode: null, dups: false });
  });
});

describe('the scene « streets » — his gestures', () => {
  it('act trace: east and north only, a refused step hears its own line, a repeat is refused, done at the count', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('trace', { count: 3, right: 'ok', say: SAY }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('trace');
    scene.touch(1, 1); // a diagonal: not a neighbour
    expect(c.say).toHaveBeenLastCalledWith('far', 'bad');
    scene.touch(1, 0);
    scene.touch(0, 0); // back west
    expect(c.say).toHaveBeenLastCalledWith('back', 'bad');
    expect(scene.view().path).toEqual([[0, 0], [1, 0]]);
    scene.wipe();
    expect(scene.view().path).toEqual([[0, 0]]);
    await trace(scene, 'EEENN');
    expect(scene.view().kept).toEqual(['EEENN']);
    await trace(scene, 'EEENN'); // the same again
    expect(c.say).toHaveBeenLastCalledWith('dup', 'bad');
    expect(scene.view().kept).toEqual(['EEENN']);
    expect(scene.view().path).toEqual([[0, 0]]);
    await trace(scene, 'NNEEE');
    expect(await settled(p)).toBe(false);
    await trace(scene, 'ENENE');
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ mode: null, distinct: 3 });
    scene.touch(1, 0); // over: a touch changes nothing
    expect(scene.view().path).toBeNull();
  });

  it('act trace on the one-block sandbox: two paths and no more', async () => {
    const { scene } = make({ c: 1, r: 1 });
    const c = ctx();
    const p = scene.act('trace', { count: 2, say: SAY }, c);
    await trace(scene, 'EN');
    await trace(scene, 'EN');
    expect(c.say).toHaveBeenLastCalledWith('dup', 'bad');
    await trace(scene, 'NE');
    expect(await settled(p)).toBe(true);
    expect(scene.view().kept).toEqual(['EN', 'NE']);
  });

  it('act spot: a path written once hears « once »; one written twice resolves and marks the repeats', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('jumble', { instant: true });
      const c = ctx();
      const p = scene.act('spot', { right: 'ok', say: { once: 'once' } }, c);
      const { twice } = scene.view();
      await scene.spot(twice.indexOf(false));
      expect(c.say).toHaveBeenLastCalledWith('once', 'bad');
      expect(await settled(p)).toBe(false);
      await scene.spot(twice.indexOf(true));
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view().dups).toBe(true);
    }
  });

  it('act fill border: the border badges, a wrong number stays his and hears « side »', async () => {
    const { scene } = make();
    await scene.do('badges', { on: true, fill: 'start' });
    const c = ctx();
    const p = scene.act('fill', { which: 'border', right: 'ok', say: FILL }, c);
    expect(scene.view().open).toBe(5); // 3 along the bottom street, 2 up the left one
    await scene.enter('2,0', '2'); // its west neighbour is not filled yet
    expect(c.say).toHaveBeenLastCalledWith('first', 'bad');
    await scene.enter('1,0', '2');
    expect(c.say).toHaveBeenLastCalledWith('side', 'bad');
    expect(scene.view().badges['1,0']).toMatchObject({ typed: '2', state: 'bad' });
    for (const q of ['1,0', '2,0', '3,0', '0,1', '0,2']) await scene.enter(q, '1');
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ mode: null, open: 0 });
  });

  it('act fill inner: says which street he forgot, never the number; then the goal', async () => {
    for (const props of VARIANTS) {
      const r = Number(props.r);
      const { scene } = make(props);
      await scene.settle('fill', { which: 'border' });
      const c = ctx();
      const p = scene.act('fill', { which: 'inner', right: 'ok', say: FILL }, c);
      expect(scene.view().open).toBe(3 * r - 1);
      await scene.enter('1,1', '1'); // west 1 = south 1
      expect(c.say).toHaveBeenLastCalledWith('one', 'bad');
      await scene.enter('1,1', '7');
      expect(c.say).toHaveBeenLastCalledWith('both', 'bad');
      await scene.enter('1,1', '2');
      await scene.enter('2,1', '2'); // west (1,1) = 2 only: he forgot the south street
      expect(c.say).toHaveBeenLastCalledWith('south', 'bad');
      await scene.enter('1,2', '2'); // south (1,1) = 2 only: he forgot the west street
      expect(c.say).toHaveBeenLastCalledWith('west', 'bad');
      const said = c.say.mock.calls.map((x) => x[0]);
      expect(said.every((x) => Object.values(FILL).includes(x))).toBe(true); // lines only, never a number
      const ways = waysTable(3, r);
      for (let j = 1; j <= r; j += 1) for (let i = 1; i <= 3; i += 1) if (!(i === 3 && j === r)) await scene.enter(`${i},${j}`, String(ways[`${i},${j}`]));
      expect(await settled(p)).toBe(true);
      const g = ctx();
      const q = scene.act('fill', { which: 'goal', right: 'win', say: FILL }, g);
      await scene.enter(`3,${r}`, String(ways[`3,${r - 1}`])); // only the south neighbour
      // only the south neighbour: « west » forgotten — or « one » when both neighbours hold the same number (r = 3)
      expect(g.say).toHaveBeenLastCalledWith(ways[`2,${r}`] === ways[`3,${r - 1}`] ? 'one' : 'west', 'bad');
      await scene.enter(`3,${r}`, String(ANSWERS[r]));
      expect(g.say).toHaveBeenLastCalledWith('win', 'good');
      expect(await settled(q)).toBe(true);
      expect(scene.view().badges[`3,${r}`]).toMatchObject({ v: ANSWERS[r], state: 'ok' });
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('trace', { count: 3 });
    expect(scene.view()).toMatchObject({ distinct: 3, mode: null, path: null });
    await scene.do('reset');
    await scene.settle('spot', {});
    expect(scene.view()).toMatchObject({ distinct: 6, dups: true });
    await scene.do('reset');
    await scene.settle('fill', { which: 'border' });
    await scene.settle('fill', { which: 'inner' });
    await scene.settle('fill', { which: 'goal' });
    expect(scene.view().badges['3,4']).toMatchObject({ v: 35, state: 'ok' });
    expect(scene.view().filled).toBe(20);
  });
});
