// The scene family « shore » (scenes/shore.jsx). No DOM environment for vitest here (no jsdom): the drawing is checked
// by a server render for the three variants of « Les grues et les tortues », and the behaviour — every action, the
// acts, settle, stop — on its React-free core `createShore`, the very object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, createShore, legsOf, shoreNumbers, spread } from './shore';

const VARIANTS = [52, 56, 60].map((p) => ({ heads: 18, legs: String(p) }));
const turtlesOf = (p) => (p - 36) / 2;
const instantSleep = () => Promise.resolve();
const make = (props = VARIANTS[0]) => {
  const changes = [];
  const fx = vi.fn();
  const scene = createShore({ props, onChange: (v) => changes.push(v), fx, sleep: instantSleep });
  return { scene, changes, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
  return done;
};

describe('the scene « shore » — drawing', () => {
  for (const props of VARIANTS) {
    it(`draws the pond for ${props.legs} legs, with and without the sandbox`, () => {
      for (const sandbox of [null, { title: 'Ton petit rivage : 3 animaux', done: 'stop' }]) {
        const html = renderToString(<Scene props={props} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
        expect(html).toContain('data-tl-scene="shore"');
        expect(html).toContain('L’ÉTANG');
        expect(html).not.toMatch(/NaN|undefined|\[object/);
        expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
        expect(html.match(/data-tl-animal="/g)).toHaveLength(18);
        expect(html).toContain('data-tl-hidden="18"'); // the big shore starts in its reeds: nothing of the mix is shown
      }
    });
  }

  it('fits every animal inside the shore and the box, for 1 to 24 animals', () => {
    for (let n = 1; n <= 24; n += 1) {
      const k = shoreNumbers({ heads: n, legs: 3 * n });
      expect(k.spots).toHaveLength(n);
      for (const p of k.spots) {
        expect(p.x - 30 * k.scale).toBeGreaterThanOrEqual(8);
        expect(p.x + 36 * k.scale).toBeLessThanOrEqual(396 - 8);
        expect(p.y - 86 * k.scale).toBeGreaterThanOrEqual(196); // under the controls
        expect(p.y).toBeLessThanOrEqual(540);
      }
    }
  });

  it('spreads the turtles and keeps their number', () => {
    for (let t = 0; t <= 18; t += 1) expect(spread(18, t).filter((x) => x === 't')).toHaveLength(t);
    expect(legsOf(['c', 't', null])).toBe(6);
  });
});

describe('the scene « shore » — actions', () => {
  it('reads its numbers from its settings, never its own', () => {
    for (const props of VARIANTS) expect(shoreNumbers(props)).toMatchObject({ n: 18, legs: Number(props.legs), max: 72 });
    expect(shoreNumbers({ heads: 10, legs: 26 })).toMatchObject({ n: 10, legs: 26, max: 40 });
  });

  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { fill: 'hidden' }],
      ['data', { n: 3 }],
      ['mark', { what: 'legend', on: true }],
      ['reveal', { turtles: 9 }],
      ['count', {}],
      ['cranes', {}],
      ['convert', { to: 8 }],
      ['gauge', { on: true }],
    ];
    for (const instant of [false, true]) {
      const { scene, fx } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      expect(scene.view()).toMatchObject({ turtles: 8, cranes: 10, hidden: 0, legs: 52, shown: 52, verdict: 'ok', data: 3 });
      expect(scene.view().marks.legend).toBe(true);
      expect(fx.mock.calls.length > 0).toBe(!instant);
    }
  });

  it('moitié-moitié counts 54 legs: off the target in every variant', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reveal', { turtles: 9 });
      await scene.do('count');
      expect(scene.view().shown).toBe(54);
      expect(scene.view().verdict).toBe(Number(props.legs) < 54 ? 'high' : 'low');
    }
  });

  it('cranes gives 2n legs; convert reaches the target with the answer of each variant, and goes back down', async () => {
    for (const props of VARIANTS) {
      const { scene } = make(props);
      await scene.do('reset', { fill: 'mix', turtles: 9 });
      await scene.do('cranes');
      expect(scene.view()).toMatchObject({ legs: 36, turtles: 0, verdict: 'low' });
      await scene.do('convert', { to: String(turtlesOf(Number(props.legs))) });
      expect(scene.view()).toMatchObject({ legs: Number(props.legs), verdict: 'ok', turtles: turtlesOf(Number(props.legs)) });
      await scene.do('convert', { to: 18 });
      expect(scene.view()).toMatchObject({ legs: 72, verdict: 'high' });
      await scene.do('convert', { to: 3 });
      expect(scene.view()).toMatchObject({ legs: 42, turtles: 3 });
    }
  });

  it('the « +2 pattes » flies from the animal that changed', async () => {
    const { scene } = make();
    await scene.do('reset', { fill: 'cranes' });
    await scene.do('convert', { to: 1 });
    expect(scene.view().fly).toMatchObject({ text: '+2 pattes' });
    expect(scene.view().kinds[scene.view().fly.i]).toBe('t');
  });

  it('resolves an unknown action quietly', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop leaves the shore hidden in its reeds, marks off', async () => {
    const { scene } = make();
    await scene.do('reset', { fill: 'cranes', gauge: true });
    await scene.do('mark', { what: 'heads', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ hidden: 18, gauge: false, shown: null, marks: {}, mode: null });
  });
});

describe('the scene « shore » — his gestures', () => {
  it('act cranes: waits for his press, then every animal is a crane', async () => {
    const { scene } = make();
    await scene.do('reset', { fill: 'mix', turtles: 9 });
    const c = ctx();
    const p = scene.act('cranes', {}, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('cranes');
    expect(await settled(p)).toBe(false);
    scene.touch(0); // a touch on an animal is not the button
    expect(await settled(p)).toBe(false);
    await scene.press();
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ mode: null, cranes: 18, legs: 36, shown: 36 });
  });

  it('act change: a turtle hears its line and stays; a crane becomes a turtle (+2) and resolves', async () => {
    const { scene, fx } = make();
    await scene.do('reset', { fill: 'mix', turtles: 1, gauge: true });
    const turtle = scene.view().kinds.indexOf('t');
    const crane = scene.view().kinds.indexOf('c');
    const c = ctx();
    const p = scene.act('change', { times: 1, turtle: 'already' }, c);
    expect(scene.view().mode).toBe('change');
    scene.touch(turtle);
    expect(c.say).toHaveBeenLastCalledWith('already', 'bad');
    expect(scene.view().turtles).toBe(1);
    expect(await settled(p)).toBe(false);
    scene.touch(crane);
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ turtles: 2, legs: 40, mode: null });
    expect(scene.view().fly).toMatchObject({ i: crane, text: '+2 pattes' });
    expect(fx).toHaveBeenCalledWith('up');
    scene.touch(0); // once done, a touch changes nothing
    expect(scene.view().turtles).toBe(2);
  });

  it('act change: asks for `times` touches', async () => {
    const { scene } = make();
    await scene.do('reset', { fill: 'cranes' });
    const p = scene.act('change', { times: 2 }, ctx());
    scene.touch(3);
    expect(await settled(p)).toBe(false);
    scene.touch(3); // already a turtle: nothing
    expect(await settled(p)).toBe(false);
    scene.touch(4);
    expect(await settled(p)).toBe(true);
    expect(scene.view().turtles).toBe(2);
  });

  it('act count: waits for his press, counts heads and legs, then shows the gauge', async () => {
    const { scene, changes } = make(VARIANTS[1]);
    await scene.do('reset', { fill: 'mix', turtles: 10 });
    const p = scene.act('count', {}, ctx());
    expect(scene.view()).toMatchObject({ mode: 'count', shown: null, verdict: 'off' });
    await scene.press();
    expect(await settled(p)).toBe(true);
    expect(changes.some((v) => v.counting === 9 && v.heads === 9)).toBe(true); // the tally went animal by animal
    expect(scene.view()).toMatchObject({ mode: null, counting: null, shown: 56, heads: 18, verdict: 'ok' });
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make();
    await scene.do('reset', { fill: 'mix', turtles: 9 });
    await scene.settle('count', {});
    expect(scene.view()).toMatchObject({ shown: 54, mode: null });
    await scene.settle('cranes', {});
    expect(scene.view()).toMatchObject({ cranes: 18, legs: 36 });
    await scene.settle('change', { times: 1 });
    expect(scene.view()).toMatchObject({ turtles: 1, legs: 38, mode: null });
  });
});
