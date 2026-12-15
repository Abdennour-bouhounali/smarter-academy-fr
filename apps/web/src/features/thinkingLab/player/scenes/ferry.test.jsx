// The scene family « ferry » (scenes/ferry.jsx). No DOM in vitest here: the drawing is checked by a server render,
// the behaviour — every action, the acts, settle, stop, the sandbox — on the React-free core `createFerry`, the very
// object the component's ref hands to the player.
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Scene, FerryView, createFerry, crossingOutcome, dangerOn, ferryNumbers } from './ferry';

const PROPS = { who: 'Inès' };
const instantSleep = () => Promise.resolve();
const make = (props = PROPS) => {
  const fx = vi.fn();
  const scene = createFerry({ props, fx, sleep: instantSleep });
  return { scene, fx };
};
const ctx = () => ({ say: vi.fn(() => Promise.resolve()), hush: vi.fn(), zone: vi.fn(), fx: vi.fn(), wait: () => Promise.resolve() });
const settled = async (p) => {
  let done = false;
  p.then(() => (done = true));
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
  return done;
};
const flush = async () => {
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
};

describe('the rules of the river', () => {
  const start = { side: 0, at: { renard: 0, poule: 0, grain: 0 } };

  it('a forbidden pair is only where the rower is not', () => {
    expect(dangerOn(start, 0)).toBeNull();
    expect(dangerOn({ ...start, side: 1 }, 0)).toEqual({ bank: 0, eater: 'renard', eaten: 'poule' });
    expect(dangerOn({ side: 1, at: { renard: 0, poule: 1, grain: 0 } }, 0)).toBeNull(); // the fox does not eat the grain
  });

  it('the first crossing: only the hen leaves a calm bank', () => {
    expect(crossingOutcome(start, 'renard').danger).toMatchObject({ eater: 'poule', eaten: 'grain' });
    expect(crossingOutcome(start, 'grain').danger).toMatchObject({ eater: 'renard', eaten: 'poule' });
    expect(crossingOutcome(start, null).danger).not.toBeNull();
    expect(crossingOutcome(start, 'poule').danger).toBeNull();
  });

  it('the seven crossings of the session are all legal and end with everything across', () => {
    let st = start;
    for (const cargo of ['poule', null, 'renard', 'poule', 'grain', null, 'poule']) {
      const { next, danger } = crossingOutcome(st, cargo);
      expect(danger).toBeNull();
      st = next;
    }
    expect(st).toEqual({ side: 1, at: { renard: 1, poule: 1, grain: 1 } });
  });

  it('reads its settings, with the defaults of the story', () => {
    expect(ferryNumbers({}).things.map((t) => t.key)).toEqual(['renard', 'poule', 'grain']);
    expect(ferryNumbers({ who: 'Malo' }).who).toBe('Malo');
  });
});

describe('the scene « ferry » — drawing', () => {
  it('draws the river, with and without the sandbox', () => {
    for (const sandbox of [null, { crossings: 2, title: 'Essaie la barque : deux traversées', done: 'stop', say: {} }]) {
      const html = renderToString(<Scene props={PROPS} sandbox={sandbox} say={() => Promise.resolve()} hush={() => {}} fx={() => {}} />);
      expect(html).toContain('data-tl-scene="ferry"');
      expect(html).toContain('data-tl-boat');
      for (const k of ['renard', 'poule', 'grain']) expect(html).toContain(`data-tl-thing="${k}"`);
      expect(html).toContain('0 traversée');
      expect(html).not.toMatch(/NaN|undefined|\[object/);
      expect(html.includes('data-tl-sandbox')).toBe(Boolean(sandbox));
    }
  });

  it('draws a state: the cargo in the boat, a danger, the signs, the counter', () => {
    const { scene } = make();
    const view = { ...scene.view(), side: 1, at: { renard: 0, poule: 0, grain: 1 }, cargo: 'grain', count: 3, data: 2, danger: { bank: 0, eater: 'renard', eaten: 'poule' }, interactive: true };
    const html = renderToString(<FerryView numbers={scene.numbers} view={view} />);
    expect(html).toContain('data-tl-at="boat"');
    expect(html).toContain('3 traversées');
    expect(html).toContain('Le renard mange la poule !');
    expect(html).toContain('Qui mange qui ?');
    expect(html).toContain('Barque : Inès + 1 chose');
  });
});

describe('the scene « ferry » — actions', () => {
  it('resolves each documented action, animated and with instant: true', async () => {
    const calls = [
      ['reset', { side: 0, far: ['poule'], count: 2 }],
      ['load', { what: 'renard' }],
      ['unload', {}],
      ['cross', { what: 'renard' }],
      ['warn', { eater: 'renard', eaten: 'poule' }],
      ['hop', {}],
      ['mark', { what: 'boat', on: true }],
      ['data', { n: 2 }],
    ];
    for (const instant of [false, true]) {
      const { scene } = make();
      for (const [name, args] of calls) await expect(scene.do(name, { ...args, instant })).resolves.toBeUndefined();
      const v = scene.view();
      expect(v).toMatchObject({ side: 1, count: 3, cargo: null, danger: null, away: false, data: 2 });
      expect(v.at).toEqual({ renard: 1, poule: 1, grain: 0 });
      expect(v.marks.boat).toBe(true);
    }
  });

  it('a scripted crossing that leaves a pair is shown, then undone', async () => {
    const { scene } = make();
    const seen = [];
    const s2 = createFerry({ props: PROPS, onChange: (v) => seen.push(v), sleep: instantSleep });
    await s2.do('cross', { what: 'renard' });
    expect(seen.some((v) => v.danger?.eater === 'poule' && v.count === 1)).toBe(true);
    expect(s2.view()).toMatchObject({ side: 0, count: 0, danger: null });
    expect(s2.view().at).toEqual({ renard: 0, poule: 0, grain: 0 });
    // an empty boat leaving everything behind is undone too…
    await scene.do('cross');
    expect(scene.view()).toMatchObject({ count: 0, side: 0 });
    // …except in the telling of what a crossing is (`demo`: there and back, counted)
    await scene.do('cross', { demo: true });
    await scene.do('cross', { demo: true });
    expect(scene.view()).toMatchObject({ count: 2, side: 0, danger: null });
  });

  it('load refuses a thing of the other bank', async () => {
    const { scene } = make();
    await scene.do('reset', { far: ['poule'] });
    await scene.do('load', { what: 'poule' });
    expect(scene.view()).toMatchObject({ cargo: null, refuse: 'poule' });
  });

  it('resolves an unknown action or act quietly (the player asks every scene for « data »)', async () => {
    const { scene } = make();
    await expect(scene.do('climb')).resolves.toBeUndefined();
    await expect(scene.act('nothing', {}, ctx())).resolves.toBeUndefined();
  });

  it('stop puts everything back at the start, marks off', async () => {
    const { scene } = make();
    await scene.do('reset', { side: 1, far: ['renard'], count: 5 });
    await scene.do('mark', { what: 'count', on: true });
    await scene.stop();
    expect(scene.view()).toMatchObject({ side: 0, count: 0, cargo: null, marks: {}, mode: null });
    expect(scene.view().at).toEqual({ renard: 0, poule: 0, grain: 0 });
  });
});

describe('the scene « ferry » — his gestures', () => {
  it('act cross (Sophie\'s idea): the wanted crossing fails in front of him, `right` is heard, it is undone, it resolves', async () => {
    const { scene } = make();
    const c = ctx();
    const p = scene.act('cross', { want: 'renard', right: 'q1ok', say: { poule: 'other', grain: 'other', none: 'other' } }, c);
    expect(c.zone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'label' }));
    expect(scene.view().mode).toBe('cross');
    scene.tap('poule');
    expect(scene.view().cargo).toBe('poule');
    scene.drop('renard', 'boat'); // dragged in: the hen steps back out
    expect(scene.view().cargo).toBe('renard');
    await scene.go();
    expect(c.say).toHaveBeenCalledWith('q1ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ side: 0, count: 0, mode: null, danger: null });
  });

  it('act cross (who first?): a wrong thing shows ITS pair, is undone and asked again; the hen resolves', async () => {
    const { scene } = make();
    const c = ctx();
    const args = { want: 'poule', right: 'ok', say: { renard: 'eathg', grain: 'eatfh', none: 'alone' } };
    const p = scene.act('cross', args, c);
    scene.tap('renard');
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('eathg', 'bad');
    expect(scene.view()).toMatchObject({ side: 0, count: 0, mode: 'cross' });
    await scene.go(); // empty boat
    expect(c.say).toHaveBeenLastCalledWith('alone', 'bad');
    scene.tap('grain');
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('eatfh', 'bad');
    expect(c.hush).toHaveBeenCalledTimes(3);
    expect(await settled(p)).toBe(false);
    scene.tap('poule');
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ side: 1, count: 1, mode: null });
    expect(scene.view().at.poule).toBe(1);
  });

  it('act cross (the return WITH a passenger): an empty return lets the fox eat; the fox back is undone; the hen back resolves', async () => {
    const { scene } = make();
    await scene.do('reset', { side: 1, far: ['renard', 'poule'], count: 3 });
    const c = ctx();
    const p = scene.act('cross', { want: 'poule', right: 'ok', say: { none: 'eatfh', renard: 'fox' } }, c);
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('eatfh', 'bad');
    expect(scene.view()).toMatchObject({ side: 1, count: 3 });
    scene.tap('renard');
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('fox', 'bad');
    expect(scene.view()).toMatchObject({ side: 1, count: 3 });
    expect(scene.view().at.renard).toBe(1);
    scene.tap('grain'); // the grain is on the other bank: refused
    expect(scene.view().cargo).toBe(null);
    scene.tap('poule');
    await scene.go();
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ side: 0, count: 4 });
    expect(scene.view().at).toEqual({ renard: 1, poule: 0, grain: 0 });
  });

  it('act free: a danger is undone; too many crossings bring the start back; the right count resolves', async () => {
    const { scene } = make();
    await scene.do('reset', { side: 0, far: ['renard'], count: 4 });
    const c = ctx();
    const p = scene.act('free', { answer: 7, right: 'ok', high: 'long', say: { renardpoule: 'eatfh', poulegrain: 'eathg' } }, c);
    await scene.go(); // empty: the hen with the grain
    expect(c.say).toHaveBeenLastCalledWith('eathg', 'bad');
    expect(scene.view()).toMatchObject({ side: 0, count: 4 });
    // a long way: grain, back, poule — after a useless return trip with the grain
    scene.tap('grain');
    await scene.go(); // 5
    scene.tap('grain');
    await scene.go(); // 6, the grain back
    scene.tap('grain');
    await scene.go(); // 7
    await scene.go(); // 8
    scene.tap('poule');
    await scene.go(); // 9: all across, too many
    expect(c.say).toHaveBeenLastCalledWith('long', 'bad');
    await flush();
    expect(scene.view()).toMatchObject({ side: 0, count: 4, mode: 'free' });
    expect(await settled(p)).toBe(false);
    scene.tap('grain');
    await scene.go();
    await scene.go();
    scene.tap('poule');
    await scene.go();
    expect(c.say).toHaveBeenLastCalledWith('ok', 'good');
    expect(await settled(p)).toBe(true);
    expect(scene.view()).toMatchObject({ side: 1, count: 7, over: true, mode: null });
  });

  it('« Recommencer » brings back the state the act started from', async () => {
    const { scene } = make();
    await scene.do('reset', { side: 0, far: ['renard'], count: 4 });
    scene.act('free', { answer: 7, right: 'ok', high: 'long', say: {} }, ctx());
    scene.tap('grain');
    await scene.go();
    expect(scene.view().count).toBe(5);
    scene.restart();
    expect(scene.view()).toMatchObject({ side: 0, count: 4 });
    expect(scene.view().at).toEqual({ renard: 1, poule: 0, grain: 0 });
  });

  it('nothing moves by his hand outside an act or the sandbox', async () => {
    const { scene } = make();
    scene.tap('poule');
    await scene.go();
    expect(scene.view()).toMatchObject({ cargo: null, count: 0 });
  });

  it('settle leaves the scene as his finished gesture left it', async () => {
    const { scene } = make();
    await scene.settle('cross', { want: 'renard' }); // a refuted idea: nothing stays
    expect(scene.view()).toMatchObject({ side: 0, count: 0 });
    await scene.settle('cross', { want: 'poule' });
    expect(scene.view()).toMatchObject({ side: 1, count: 1 });
    await scene.do('reset', { side: 1, far: ['renard', 'poule'], count: 3, instant: true });
    await scene.settle('cross', { want: 'poule' });
    expect(scene.view()).toMatchObject({ side: 0, count: 4 });
    await scene.settle('free', { answer: 7 });
    expect(scene.view()).toMatchObject({ side: 1, count: 7, over: true });
  });

  it('the sandbox: two crossings, a danger undone and not counted, then its last line', async () => {
    const { scene } = make();
    const talk = vi.fn();
    scene.setSandbox({ crossings: 2, done: 'stop', say: { renardpoule: 'eatfh', poulegrain: 'eathg' } }, talk, () => {});
    scene.tap('renard');
    await scene.go();
    expect(talk).toHaveBeenLastCalledWith('eathg');
    expect(scene.view().count).toBe(0);
    scene.tap('poule');
    await scene.go();
    expect(scene.view().count).toBe(1);
    await scene.go();
    expect(scene.view().count).toBe(2);
    expect(talk).toHaveBeenLastCalledWith('stop');
    scene.tap('renard');
    await scene.go();
    expect(scene.view()).toMatchObject({ count: 2, cargo: null });
    scene.restart();
    expect(scene.view().count).toBe(0);
  });
});
