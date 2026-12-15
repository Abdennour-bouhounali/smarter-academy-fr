// The scene family « shadow » (scenes/shadow.jsx). No DOM environment for vitest here: the drawing is checked by a
// server render for the three variants of « L'ombre du grand peuplier », and the scene's behaviour — every action, the
// acts, settle, stop, the sandbox — on its React-free core `createShadow`, the very object the ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createShadow, shadowNumbers, layout, fr } from './shadow';

const VARIANTS = [12, 18, 24].map((L) => ({ stick: 200, stickShadow: 3, shadow: String(L), who: 'Inès', tree: 'peuplier', park: 'Le parc du collège' }));
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createShadow({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « shadow » — numbers and drawing', () => {
  it('computes the tree from its settings: height, ratio, where to plant', () => {
    const want = [
      [8, 4, 9],
      [12, 6, 15],
      [16, 8, 21],
    ];
    VARIANTS.forEach((props, i) => {
      const k = shadowNumbers(props);
      expect([k.H, k.k, k.plantAt]).toEqual(want[i]);
      expect(k.s).toBe(2);
    });
  });

  for (const props of VARIANTS) {
    it(`draws the park for a shadow of ${props.shadow} m, with and without the sandbox, and never writes the height before his factor`, () => {
      const H = shadowNumbers(props).H;
      for (const sandbox of [null, { title: 'Déplace le soleil', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="shadow"');
        expect(html).toContain('LE PARC DU COLLÈGE');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        expect(html).not.toContain(`>${H} m<`);
      }
    });
  }

  it('fits the tree and its longest shadow in the park, the tree touched by the ray at its top only', () => {
    for (const props of VARIANTS) {
      const k = shadowNumbers(props);
      for (const f of k.F) {
        const g = layout(k, { f, stick: 1, at: k.spot0 });
        expect(g.tip.x).toBeLessThanOrEqual(384 + 1e-9);
        expect(g.top.y).toBeGreaterThan(150);
        expect(g.ratio).toBeCloseTo(k.k, 9); // the ratio of the shadows never moves with the sun
      }
      const low = layout(k, { f: k.F[0], stick: 2, at: k.plantAt });
      expect(low.meets).toBe(true);
      expect(low.tip.x).toBeCloseTo(low.jtip.x, 9);
    }
  });

  it('writes a length in French', () => {
    expect(fr(1.5)).toBe('1,5');
    expect(fr(12)).toBe('12');
  });
});

describe('the scene « shadow » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { stick: 0, rays: false, shadows: false }],
      ['show', { what: 'stick' }],
      ['show', { what: 'rays' }],
      ['show', { what: 'shadows' }],
      ['tape', { on: 'stick' }],
      ['tape', { on: 'tree' }],
      ['sun', { to: 2 }],
      ['sun', { to: 0 }],
      ['mark', { what: 'tree', on: true }],
      ['show', { what: 'triangles' }],
      ['plant', { at: 9 }],
      ['grow', { k: 3 }],
      ['data', { n: 3 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      expect(scene.view()).toMatchObject({ sun: 0, stick: 2, at: 9, grow: 3, rays: true, shadows: true, tri: true, tape: { tree: true, stick: true }, marks: { tree: true } });
      expect(scene.view().f).toBe(1.5);
    }
  });

  it('the sun moves the shadows: lower sun, longer shadows', async () => {
    const { scene, fx } = make(VARIANTS[1]);
    await scene.do('reset', {});
    const k = scene.numbers;
    expect(layout(k, scene.view()).Lf).toBe(18);
    await scene.do('sun', { to: 1 });
    expect(layout(k, scene.view()).Lf).toBeCloseTo(12, 9);
    await scene.do('sun', { to: 2 });
    expect(layout(k, scene.view()).Lf).toBeCloseTo(9, 9);
    expect(layout(k, scene.view()).bf).toBeCloseTo(1.5, 9);
    expect(fx).toHaveBeenCalled();
  });

  it('data shows the givens one after the other', async () => {
    const { scene } = make();
    await scene.do('data', { n: 1 });
    expect(scene.view()).toMatchObject({ stick: 1, rays: false });
    await scene.do('data', { n: 3 });
    expect(scene.view()).toMatchObject({ rays: true, shadows: true, tape: { tree: true, stick: true } });
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the bare park: the tree alone, the sun low, nothing marked', async () => {
    const { scene } = make();
    await scene.do('reset', { tape: true, tri: true });
    await scene.do('sun', { to: 2, instant: true });
    await scene.do('mark', { what: 'sun', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ sun: 0, stick: 0, rays: false, shadows: false, tri: false, grow: 0, marks: {}, mode: null, tape: { tree: false, stick: false } });
  });
});

describe('the scene « shadow » — his gestures', () => {
  it('act tape: the tree and the stick hear their line; both shadows measured resolve it', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('tape', { say: { tree: 'tt', stick: 'ts' }, right: 'ok' }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('tape');
    await scene.touch('tape', 'tree');
    expect(c.say).toHaveBeenLastCalledWith('tt', 'bad');
    await scene.touch('tape', 'stick');
    expect(c.say).toHaveBeenLastCalledWith('ts', 'bad');
    await scene.touch('tape', 'tree-shadow');
    expect(scene.view().tape).toEqual({ tree: true, stick: false });
    expect(await settled(p)).toBe(false);
    await scene.touch('tape', 'stick-shadow');
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view().mode).toBe(null);
  });

  it('act sun: two other places resolve it; the idea changes, the ratio stays', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', {});
      const k = scene.numbers;
      const c = ctx();
      const p = scene.act('sun', { visits: 2, idea: true }, c);
      expect(scene.view()).toMatchObject({ mode: 'sun', idea: true, ratio: true });
      const ideas = [layout(k, scene.view()).idea];
      scene.touch('sun', 0); // where it already is: nothing
      await scene.touch('sun', 1);
      ideas.push(layout(k, scene.view()).idea);
      expect(await settled(p)).toBe(false);
      await scene.touch('sun', 2);
      ideas.push(layout(k, scene.view()).idea);
      expect(await settled(p)).toBe(true);
      expect(new Set(ideas.map((x) => fr(x))).size).toBe(3); // the « difference » idea gives three different trees
      expect(layout(k, scene.view()).ratio).toBeCloseTo(k.k, 9);
      expect(c.hush).toHaveBeenCalledTimes(2);
    }
  });

  it('act plant: too near hears « low », too far « high », the right place resolves', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', {});
      await scene.do('sun', { to: 1, instant: true });
      const k = scene.numbers;
      const c = ctx();
      const p = scene.act('plant', { answer: String(k.plantAt), low: 'low', high: 'high', right: 'ok' }, c);
      expect(scene.view().sun).toBe(0); // planted at the statement's moment
      await scene.touch('spot', k.plantAt - 2);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      expect(layout(k, scene.view()).shaded).toBe(true);
      await scene.touch('spot', k.plantAt + 1);
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      expect(await settled(p)).toBe(false);
      await scene.touch('spot', k.plantAt);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(layout(k, scene.view()).meets).toBe(true);
      await scene.touch('spot', 1); // once found, a touch changes nothing
      expect(scene.view().at).toBe(k.plantAt);
    }
  });

  it('act grow: his factor is drawn; the ratio covers the big triangle', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      const k = scene.numbers;
      const c = ctx();
      const p = scene.act('grow', { answer: String(k.k), low: 'low', high: 'high', right: 'ok' }, c);
      expect(scene.view()).toMatchObject({ mode: 'grow', stick: 2, at: k.plantAt, tri: true });
      await scene.touch('factor', 2);
      expect(c.say).toHaveBeenLastCalledWith('low', 'bad');
      expect(scene.view().grow).toBe(2);
      await scene.touch('factor', k.k + 1);
      expect(c.say).toHaveBeenLastCalledWith('high', 'bad');
      expect(await settled(p)).toBe(false);
      await scene.touch('factor', k.k);
      expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
      expect(await settled(p)).toBe(true);
      expect(scene.view().grow).toBe(k.k);
      // his triangle's vertical side is the tree: the stick's height times the factor
      expect(k.s * scene.view().grow).toBe(k.H);
    }
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make(VARIANTS[2]);
    await scene.settle('tape');
    expect(scene.view()).toMatchObject({ mode: null, tape: { tree: true, stick: true }, stick: 1 });
    await scene.settle('sun', { idea: true });
    expect(scene.view()).toMatchObject({ idea: true, ratio: true, sun: 2 });
    await scene.settle('plant', { answer: 21 });
    expect(scene.view()).toMatchObject({ stick: 2, at: 21, sun: 0 });
    await scene.settle('grow', { answer: 8 });
    expect(scene.view()).toMatchObject({ stick: 2, at: 21, grow: 8, tri: true });
  });

  it('the sandbox moves the sun with no number away from the statement\'s moment', async () => {
    const { scene } = make();
    await scene.do('data', { n: 3 });
    expect(await scene.sandSun(1)).toBe(false);
    expect(scene.view().tape).toEqual({ tree: false, stick: false });
    expect(await scene.sandSun(0)).toBe(false);
    expect(scene.view().tape).toEqual({ tree: true, stick: true });
    expect(await scene.sandSun(2)).toBe(true); // the three places seen: once
    expect(await scene.sandSun(1)).toBe(false);
    scene.sandReset();
    expect(scene.view()).toMatchObject({ sun: 0, tape: { tree: true, stick: true } });
  });
});
