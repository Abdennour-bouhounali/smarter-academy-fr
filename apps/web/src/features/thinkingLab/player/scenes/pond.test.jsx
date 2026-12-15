// The scene family « pond » (scenes/pond.jsx). The repository has no DOM environment for vitest (no jsdom, no
// @testing-library): the drawing is checked by a server render for the three variants of « Les nénuphars de l'étang »,
// and the scene's behaviour — every action, the acts, settle, stop, the sandbox — on its React-free core `createPond`,
// the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createPond, pondNumbers, coverOf, fractionOf, coveredRect, grouped, CELLS, ONE_CELL } from './pond';

const VARIANTS = [20, 24, 28].map((d) => ({ d: String(d) }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createPond({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 200; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « pond » — its numbers', () => {
  it('halves the cover for each day before the end', () => {
    expect(coverOf(20, 20)).toBe(1);
    expect(coverOf(19, 20)).toBe(1 / 2);
    expect(coverOf(18, 20)).toBe(1 / 4);
    expect(fractionOf(18, 20)).toMatchObject({ top: '1', bottom: '4', cells: 16 });
    expect(fractionOf(20 - ONE_CELL, 20).cells).toBe(1);
    expect(fractionOf(5, 20).bottom).toBe('32 768');
    expect(grouped(2097152)).toBe('2 097 152');
  });

  it('covers a rectangle of whole cells that halves cleanly', () => {
    const areas = [64, 32, 16, 8, 4, 2, 1].map((n) => coveredRect(n));
    areas.forEach((r, i) => expect(r.w * r.h).toBe(CELLS / 2 ** i));
    for (let i = 1; i < areas.length; i += 1) {
      // the smaller rectangle is half of the bigger, inside it
      expect(areas[i].w <= areas[i - 1].w && areas[i].h <= areas[i - 1].h).toBe(true);
    }
    expect(coveredRect(0.5)).toEqual({ w: 0, h: 0 });
  });

  it('reads d from its settings and fits its calendar', () => {
    for (const props of VARIANTS) {
      const k = pondNumbers(props);
      expect(k.d).toBe(Number(props.d));
      expect(k.rows).toBeLessThanOrEqual(4); // four rows of seven days fit above the arrows
    }
  });
});

describe('the scene « pond » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the pond for d = ${props.d}, with and without the sandbox`, () => {
      for (const sandbox of [null, { days: 3, title: 'Laisse passer trois jours', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="pond"');
        expect(html).toContain('L’ÉTANG DU PARC');
        expect(html).toContain('Un matin'); // it opens on one lily, its day not counted
        expect(html).toContain('data-tl-cal-day="' + props.d + '"');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
      }
    });
  }
});

describe('the scene « pond » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { day: 20 }],
      ['shrink', {}],
      ['shrink', {}],
      ['grow', {}],
      ['to', { day: 5 }],
      ['to', { day: 18 }],
      ['mark', { what: 'pond', on: true }],
      ['data', { n: 2 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ day: 18, cells: 16, top: '1', bottom: '4', data: 2, sandbox: false });
      expect(v.marks.pond).toBe(true);
    }
  });

  it('opens on one lily whose day is not counted; the telling grows it', async () => {
    const { scene, fx } = make();
    expect(scene.view()).toMatchObject({ sandbox: true, rel: 0, cells: 1 });
    await scene.do('grow');
    await scene.do('grow');
    expect(scene.view()).toMatchObject({ sandbox: true, rel: 2, cells: 4, seen: [] });
    expect(fx).toHaveBeenCalledWith('up');
    await scene.do('reset', { day: '20' });
    expect(scene.view()).toMatchObject({ sandbox: false, day: 20, cells: 64, seen: [20] });
  });

  it('to walks the days one by one, both ways, and remembers them', async () => {
    const { scene, changes } = make(VARIANTS[1]);
    await scene.do('reset', { day: 24 });
    const before = changes.length;
    await scene.do('to', { day: 6 });
    expect(changes.length - before).toBe(18); // one picture per day
    expect(scene.view().cover).toBe(2 ** -18);
    expect(scene.view().seen).toHaveLength(19);
    await scene.do('to', { day: 99, instant: true }); // never past the full pond
    expect(scene.view().day).toBe(24);
  });

  it('resolves an unknown action quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves one lily again, marks and givens off', async () => {
    const { scene } = make();
    await scene.do('reset', { day: 20 });
    await scene.do('mark', { what: 'calendar', on: true });
    await scene.do('data', { n: 2 });
    await scene.stop();
    expect(scene.view()).toMatchObject({ sandbox: true, cells: 1, marks: {}, data: 0, mode: null });
  });
});

describe('the scene « pond » — his gestures', () => {
  it('act goto: a wrong day hears « wrong » and does not resolve; Sophie’s day shows an almost empty pond', async () => {
    for (const props of VARIANTS) {
      const d = Number(props.d);
      const { scene } = make(props);
      await scene.do('reset', { day: d });
      const c = ctx();
      const p = scene.act('goto', { day: String(d / 4), right: 'seen', wrong: 'notday' }, c);
      expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
      expect(scene.view().mode).toBe('goto');
      scene.touch(d / 4 + 1);
      expect(await settled(p)).toBe(false);
      expect(c.say).toHaveBeenLastCalledWith('notday', 'bad');
      expect(scene.view().day).toBe(d / 4 + 1); // the pond shows HIS day
      scene.touch(d / 4);
      expect(await settled(p)).toBe(true);
      expect(c.say).toHaveBeenLastCalledWith('seen', 'good');
      expect(scene.view().cover).toBeLessThan(1 / 30000); // a quarter of the time: almost nothing
      expect(scene.view().mode).toBe(null);
      scene.touch(3); // once found, a touch changes nothing
      expect(scene.view().day).toBe(d / 4);
    }
  });

  it('act walk back: only « un jour plus tôt » moves time; each press halves and is told; resolves at upto', async () => {
    for (const props of VARIANTS) {
      const d = Number(props.d);
      const { scene } = make(props);
      await scene.do('reset', { day: d });
      const c = ctx();
      const p = scene.act('walk', { dir: 'back', upto: String(d - 2), say: { 1: 'b1', 2: 'b2' } }, c);
      expect(scene.view()).toMatchObject({ mode: 'walk', dir: 'back' });
      await scene.press('on'); // the other arrow does nothing
      expect(scene.view().day).toBe(d);
      await scene.press('back');
      expect(scene.view()).toMatchObject({ day: d - 1, cells: 32 });
      expect(c.say).toHaveBeenLastCalledWith('b1', 'good');
      expect(await settled(p)).toBe(false);
      await scene.press('back');
      expect(c.say).toHaveBeenLastCalledWith('b2', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view()).toMatchObject({ day: d - 2, cells: 16, bottom: '4', mode: null });
      await scene.press('back'); // over
      expect(scene.view().day).toBe(d - 2);
    }
  });

  it('act walk on: « un jour plus tard » doubles up to the full pond', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.do('reset', { day: 26 });
    const c = ctx();
    const p = scene.act('walk', { dir: 'on', upto: '28', say: { 1: 'f1', 2: 'f2' } }, c);
    await scene.press('on');
    expect(scene.view().cells).toBe(32);
    await scene.press('on');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ day: 28, cells: 64, top: '1', bottom: '1' });
    expect(c.say.mock.calls.map((x) => x[0])).toEqual(['f1', 'f2']);
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[1]);
    await scene.settle('goto', { day: '6' });
    expect(scene.view()).toMatchObject({ day: 6, sandbox: false, mode: null });
    await scene.do('reset', { day: 24 });
    await scene.settle('walk', { dir: 'back', upto: '22' });
    expect(scene.view()).toMatchObject({ day: 22, cells: 16 });
    expect(scene.view().seen).toEqual([24, 23, 22]);
    await scene.settle('walk', { dir: 'on', upto: '24' });
    expect(scene.view().day).toBe(24);
  });

  it('the sandbox lets one lily grow three days, no more: 1, 2, 4, 8 cells', async () => {
    const { scene } = make();
    await scene.do('reset', { day: 20 }); // whatever the telling left, the sandbox starts from one lily
    const seen = [];
    expect(await scene.more(3)).toBe(false);
    seen.push(scene.view().cells);
    expect(await scene.more(3)).toBe(false);
    seen.push(scene.view().cells);
    expect(await scene.more(3)).toBe(true);
    seen.push(scene.view().cells);
    expect(await scene.more(3)).toBe(false);
    expect(seen).toEqual([2, 4, 8]);
    expect(scene.view()).toMatchObject({ sandbox: true, rel: 3, seen: [] });
  });
});
