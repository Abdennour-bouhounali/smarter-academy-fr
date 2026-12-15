// The scene family « square » (scenes/square.jsx). No DOM environment for vitest: the drawing is checked by a server
// render for the three variants of « Le carré magique », and the behaviour — every action, the acts, his gestures,
// settle, stop, the sandbox — on its React-free core `createSquare`, the very object the component's ref hands out.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createSquare, squareNumbers, magicSquare, lineSums, lineThrough, LINES } from './square';

const FROMS = [2, 3, 4];
const VARIANTS = FROMS.map((a) => ({ from: String(a) }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createSquare({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const flush = async () => {
  for (let i = 0; i < 30; i += 1) await Promise.resolve();
};
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  await flush();
  return done;
};

describe('the scene « square » — numbers', () => {
  it('reads its tiles from its settings; the Lo Shu shifted is magic, its centre from + 4', () => {
    for (const a of FROMS) {
      const k = squareNumbers({ from: String(a) });
      expect(k.tiles).toEqual(Array.from({ length: 9 }, (_, i) => a + i));
      expect(k.magic).toBe(3 * a + 12);
      expect(k.pair).toBe(2 * a + 8);
      const sq = magicSquare(a);
      expect(sq[4]).toBe(a + 4);
      expect([...sq].sort((x, y) => x - y)).toEqual(k.tiles);
      expect(Object.values(lineSums(sq)).every((l) => l.sum === k.magic && l.count === 3)).toBe(true);
    }
  });

  it('knows the line through a cell and its opposite', () => {
    expect(lineThrough(0)).toBe('d0');
    expect(lineThrough(1)).toBe('c1');
    expect(lineThrough(2)).toBe('d1');
    expect(lineThrough(3)).toBe('r1');
    expect(lineThrough(7)).toBe('c1');
    expect(Object.keys(LINES)).toHaveLength(8);
  });
});

describe('the scene « square » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the board for the tiles from ${props.from}, with and without the sandbox`, () => {
      for (const sandbox of [null, { tiles: 3, title: 'Pose trois jetons', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="square"');
        expect(html).toContain('LE CARRÉ MAGIQUE');
        for (let v = Number(props.from); v <= Number(props.from) + 8; v += 1) expect(html).toContain(`data-tl-tile="${v}"`);
        for (let i = 0; i < 9; i += 1) expect(html).toContain(`data-tl-cell="${i}"`);
        expect(html).toContain('data-tl-sum="d1"');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }
});

describe('the scene « square » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { magic: false }],
      ['data', { n: 2 }],
      ['put', { tile: '2', cell: 0 }],
      ['put', { tile: '10', cell: 8 }],
      ['take', { cell: 8 }],
      ['mark', { what: 'centre', on: true }],
      ['magic', { on: true }],
      ['pairs', { on: true }],
      ['through', { on: true }],
      ['data', { n: 3 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v.cells).toEqual([2, null, null, null, null, null, null, null, null]);
      expect(v.marks.centre && v.magic && v.through).toBe(true);
      expect(v.pairs).toEqual([[2, 10], [3, 9], [4, 8], [5, 7]]);
      expect(v.data).toBe(3);
    }
  });

  it('writes each line’s sum live; with the magic sum shown, green on it, red off it', async () => {
    const { scene } = make(VARIANTS[1]); // tiles 3 … 11, magic 21
    await scene.do('reset', { cells: [3, 11, 7] });
    expect(scene.view().lines.r0).toMatchObject({ sum: 21, count: 3, state: 'full' });
    expect(scene.view().lines.c0).toMatchObject({ sum: 3, count: 1, state: 'part' });
    await scene.do('magic', { on: true });
    expect(scene.view().lines.r0.state).toBe('ok');
    await scene.do('reset', { cells: [3, 11, 8] });
    expect(scene.view().lines.r0.state).toBe('bad');
    await scene.do('reset', { cells: [null, null, null, null, 11, null, null, null, 10] });
    expect(scene.view().lines.d0.state).toBe('bad'); // two tiles already over 21
    await scene.do('reset', { cells: magicSquare(3) });
    expect(scene.view().okLines).toBe(8);
  });

  it('put moves a placed tile (a swap) and resolves unknown names quietly', async () => {
    const { scene } = make();
    await scene.do('put', { tile: 2, cell: 0 });
    await scene.do('put', { tile: 3, cell: 1 });
    await scene.do('put', { tile: 2, cell: 1 });
    expect(scene.view().cells.slice(0, 2)).toEqual([3, 2]);
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves an empty board, every mark off, the magic sum hidden', async () => {
    const { scene } = make();
    await scene.do('reset', { cells: magicSquare(2), magic: true });
    await scene.do('pairs', { on: true });
    await scene.do('through', { on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ placed: 0, magic: false, through: false, pairs: [], marks: {}, over: null, mode: null });
  });
});

describe('the scene « square » — his gestures', () => {
  it('act pair: a wrong pair hears `wrong`; four right pairs, by taps or by drops, resolve after `right`', async () => {
    for (const a of FROMS) {
      const { scene } = make({ from: String(a) });
      const c = ctx();
      const p = scene.act('pair', { wrong: 'no', right: 'ok' }, c);
      expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
      scene.gesture.tap(a);
      scene.gesture.tap(a + 1);
      expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
      expect(scene.view().pairs).toEqual([]);
      scene.gesture.tap(a);
      scene.gesture.tap(a + 8);
      scene.gesture.drop(a + 1, { tile: a + 7 });
      scene.gesture.drop(a + 2, { tile: a + 6 });
      expect(await settled(p)).toBe(false);
      scene.gesture.tap(a + 4); // the lone one pairs with nobody
      scene.gesture.tap(a + 3);
      expect(c.say).toHaveBeenLastCalledWith('no', 'bad');
      scene.gesture.tap(a + 3);
      scene.gesture.tap(a + 5);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view().pairs).toHaveLength(4);
    }
  });

  it('act place: a wrong tile hears low / high and goes back; the right one stays and resolves', async () => {
    const { scene } = make(VARIANTS[0]); // tiles 2 … 10
    const c = ctx();
    const p = scene.act('place', { cell: 4, answer: 6, low: 'low', high: 'high', right: 'ok' }, c);
    await scene.gesture.drop(3, { cell: 4 });
    expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
    expect(scene.view().cells[4]).toBe(null); // back in the tray
    await scene.gesture.drop(9, { cell: 4 });
    expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
    await scene.gesture.drop(5, { cell: 0 }); // only the centre takes a tile
    expect(scene.view().cells[0]).toBe(null);
    expect(await settled(p)).toBe(false);
    scene.gesture.tap(6);
    scene.gesture.cell(4);
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view().cells[4]).toBe(6);
  });

  it('act place without `high`: a larger wrong tile hears `low`', async () => {
    const { scene } = make();
    const c = ctx();
    scene.act('place', { answer: 10, low: 'low', right: 'ok' }, c);
    await scene.gesture.drop(9, { cell: 4 });
    expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
  });

  it('act oppose: the tile anywhere but the centre; the smallest free goes opposite; the line overflows', async () => {
    for (const a of FROMS) {
      const { scene } = make({ from: String(a) });
      await scene.do('magic', { on: true });
      await scene.settle('place', { cell: 4, answer: a + 8 });
      const c = ctx();
      const p = scene.act('oppose', { tile: a + 7, wrong: 'centre', right: 'ok' }, c);
      await scene.gesture.drop(a + 7, { cell: 4 });
      expect(c.say).toHaveBeenLastCalledWith('centre', 'bad');
      await scene.gesture.drop(a + 1, { cell: 0 }); // another tile: nothing
      expect(scene.view().cells[0]).toBe(null);
      await scene.gesture.drop(a + 7, { cell: 3 });
      await flush();
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      const v = scene.view();
      expect(v.cells[5]).toBe(a);
      expect(v.over).toBe('r1');
      expect(v.lines.r1).toMatchObject({ sum: 3 * a + 15, state: 'bad' });
    }
  });

  it('act complete: a full board that is not magic hears `wrong` once; a magic one resolves (several solutions)', async () => {
    const a = 3;
    for (const target of [magicSquare(a), [...magicSquare(a)].reverse(), [0, 3, 6, 1, 4, 7, 2, 5, 8].map((i) => magicSquare(a)[i])]) {
      const { scene } = make({ from: String(a) });
      await scene.do('magic', { on: true });
      await scene.settle('place', { cell: 4, answer: 7 });
      const c = ctx();
      const p = scene.act('complete', { wrong: 'no', right: 'ok' }, c);
      // first a full board with two tiles exchanged
      const wrong = target.slice();
      [wrong[0], wrong[1]] = [wrong[1], wrong[0]];
      for (let i = 0; i < 9; i += 1) if (i !== 4) scene.gesture.drop(wrong[i], { cell: i });
      expect(c.say).toHaveBeenCalledWith('no', 'bad');
      expect(c.say).toHaveBeenCalledTimes(1);
      expect(scene.view().lines.r0.state === 'bad' || scene.view().lines.c0.state === 'bad').toBe(true);
      expect(await settled(p)).toBe(false);
      scene.gesture.drop(wrong[0], { tile: wrong[1] }); // a drop on a placed tile swaps them
      await flush();
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view().okLines).toBe(8);
    }
  });

  it('free gestures: tap then cell, a tile back to the tray, taps that swap', async () => {
    const { scene } = make();
    scene.act('complete', { wrong: 'no', right: 'ok' }, ctx());
    scene.gesture.tap(2);
    scene.gesture.cell(0);
    scene.gesture.tap(3);
    scene.gesture.cell(1);
    expect(scene.view().cells.slice(0, 2)).toEqual([2, 3]);
    scene.gesture.tap(2);
    scene.gesture.tap(3); // a selected tile on a placed one: they swap
    expect(scene.view().cells.slice(0, 2)).toEqual([3, 2]);
    scene.gesture.tap(3);
    scene.gesture.tray();
    expect(scene.view().cells[0]).toBe(null);
    scene.gesture.drop(2, { tray: true });
    expect(scene.view().placed).toBe(0);
  });

  it('settle leaves the scene as each finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]); // tiles 4 … 12
    await scene.settle('pair');
    expect(scene.view().pairs).toHaveLength(4);
    await scene.settle('place', { cell: 4, answer: 12 });
    await scene.settle('oppose', { tile: 11 });
    const v = scene.view();
    expect(v.cells.filter((x) => x !== null).sort((x, y) => x - y)).toEqual([4, 11, 12]);
    expect(v.lines[v.over].sum).toBe(27);
    await scene.settle('complete');
    expect(scene.view()).toMatchObject({ okLines: 0, placed: 9, mode: null });
    await scene.do('magic', { on: true });
    expect(scene.view().okLines).toBe(8);
  });

  it('the sandbox lets him place a few tiles, no more, and says its line once', async () => {
    const { scene } = make();
    const onDone = vi.fn();
    scene.sandbox(3, onDone);
    for (const [v, i] of [[2, 0], [3, 1], [4, 2]]) scene.gesture.drop(v, { cell: i });
    expect(scene.view().lines.r0).toMatchObject({ sum: 9, count: 3 });
    expect(onDone).toHaveBeenCalledTimes(1);
    scene.gesture.drop(5, { cell: 3 }); // a fourth: refused
    expect(scene.view().placed).toBe(3);
    scene.gesture.drop(5, { cell: 0 }); // but a swap with a placed one is allowed
    expect(scene.view().cells[0]).toBe(5);
    scene.gesture.drop(5, { tray: true });
    scene.gesture.drop(6, { cell: 0 });
    expect(onDone).toHaveBeenCalledTimes(1);
    scene.again();
    expect(scene.view().placed).toBe(0);
    scene.sandbox(0);
    scene.gesture.drop(2, { cell: 0 });
    expect(scene.view().placed).toBe(0); // no gesture outside the sandbox and the acts
  });
});
