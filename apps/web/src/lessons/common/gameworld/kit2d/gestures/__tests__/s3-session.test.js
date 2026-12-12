// KIT2D GESTURES S3 — core/session.js: one pointer session per scene (§5.2, §10.1 session.test, on a fake env).
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createHand } from '../core/session';
import { el, installDom, pointerEvent, sfxSpies, stageRun } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

/** A fake env (no tape): points are clientX / clientY as they are, `later` is a queue the test runs. */
function fakeEnv({ replaying = false } = {}) {
  const pieces = el('g', { 'data-fk-layer': 'pieces' });
  const drag = el('g', { 'data-fk-layer': 'drag' });
  const svg = el('svg', { viewBox: '0 0 960 712' }, pieces, drag);
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const queue = [];
  const added = [];
  const removers = [];
  const { sfx, played } = sfxSpies();
  const env = {
    kind: 'place',
    prefix: 'fk',
    svg,
    tape: null,
    units: () => null,
    toSvg: (e) => [e.clientX, e.clientY],
    on(target, type, fn, opts) {
      added.push(type);
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      const off = () => target.removeEventListener(type, h, opts);
      removers.push(off);
      return off;
    },
    later: (fn) => queue.push(fn),
    replaying: () => replaying,
    sfx,
    touch: () => {},
    layer: () => {},
    announce: () => {},
    dispose: () => removers.splice(0).forEach((f) => f()),
  };
  const run = () => {
    for (let n = 0; queue.length && n < 1000; n += 1) queue.shift()();
  };
  return { env, svg, pieces, drag, root, queue, run, added, played };
}

const send = (node, type, x, y, init = {}) =>
  node.dispatchEvent(pointerEvent(type, { clientX: x, clientY: y, ...init }));

/** A recording gesture. */
function recorder(id, extra = {}) {
  const log = [];
  return {
    log,
    g: {
      id,
      zone: () => true,
      start: (at, info) => {
        log.push(['start', at, info.arg]);
        return { offset: 'keep', at: [100, 100] };
      },
      move: (p, info) => log.push(['move', p, info.hand]),
      end: (p) => log.push(['end', p]),
      tap: (at) => log.push(['tap', at]),
      cancel: (info) => log.push(['cancel', info.last]),
      ...extra,
    },
  };
}

describe('session — who may press', () => {
  let f;
  let h;
  let r;
  beforeEach(() => {
    f = fakeEnv();
    h = createHand(f.env);
    r = recorder('a');
    h.register(r.g);
  });

  it('the right button and a second finger are ignored', () => {
    send(f.svg, 'pointerdown', 50, 50, { button: 2 });
    send(f.svg, 'pointerdown', 50, 50, { isPrimary: false, pointerId: 9 });
    expect(r.log).toEqual([]);
    send(f.svg, 'pointerdown', 50, 50, { pointerId: 3 });
    send(f.svg, 'pointermove', 80, 50, { pointerId: 4 }); // another pointer's move
    send(f.svg, 'pointerup', 80, 50, { pointerId: 4 }); // and its release
    expect(r.log.map((x) => x[0])).toEqual(['start']);
    expect(h.held()).not.toBeNull();
    send(f.svg, 'pointerup', 50, 50, { pointerId: 3 });
    expect(r.log.map((x) => x[0])).toEqual(['start', 'tap']);
  });

  it('a second press while one is held is ignored', () => {
    send(f.svg, 'pointerdown', 50, 50);
    send(f.svg, 'pointerdown', 70, 70);
    expect(r.log.filter((x) => x[0] === 'start')).toHaveLength(1);
  });

  it('not live, locked, or the svg gone: nothing', () => {
    let live = false;
    const g = fakeEnv();
    const h2 = createHand(g.env, { live: () => live });
    const r2 = recorder('b');
    h2.register(r2.g);
    send(g.svg, 'pointerdown', 5, 5);
    expect(r2.log).toEqual([]);
    live = true;
    h2.lockAll(true);
    send(g.svg, 'pointerdown', 5, 5);
    expect(r2.log).toEqual([]);
    h2.lockAll(false);
    g.root.connectedRoot = false;
    send(g.svg, 'pointerdown', 5, 5);
    expect(r2.log).toEqual([]);
    g.root.connectedRoot = true;
    send(g.svg, 'pointerdown', 5, 5);
    expect(r2.log.map((x) => x[0])).toEqual(['start']);
  });
});

describe('session — tap, drag, offset, cancel', () => {
  it('the dead zone tells a tap from a drag', () => {
    const f = fakeEnv();
    const h = createHand(f.env, { deadZone: 6 });
    const r = recorder('a');
    h.register(r.g);
    send(f.svg, 'pointerdown', 50, 50);
    send(f.svg, 'pointermove', 53, 54); // 5 away: inside the dead zone
    send(f.svg, 'pointerup', 53, 54);
    expect(r.log.map((x) => x[0])).toEqual(['start', 'tap']);
    expect(r.log[1][1]).toEqual([50, 50]); // the tap is where he pressed
    r.log.length = 0;
    send(f.svg, 'pointerdown', 50, 50);
    send(f.svg, 'pointermove', 56, 50); // 6: out of it
    send(f.svg, 'pointermove', 53, 50); // back inside counts now: it has moved
    send(f.svg, 'pointerup', 53, 50);
    expect(r.log.map((x) => x[0])).toEqual(['start', 'move', 'move', 'end']);
  });

  it('the grab offset is kept (the piece does not jump to the hand)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const r = recorder('a'); // the piece is at [100, 100]
    h.register(r.g);
    send(f.svg, 'pointerdown', 110, 95);
    send(f.svg, 'pointermove', 140, 95);
    send(f.svg, 'pointerup', 150, 105);
    expect(r.log[1]).toEqual(['move', [130, 100], [140, 95]]);
    expect(r.log[2]).toEqual(['end', [140, 110]]);
    expect(h.held()).toBeNull();
  });

  it("'centre' and 'jump' offsets", () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const log = [];
    h.register({
      id: 'j',
      zone: () => true,
      start: () => ({ offset: 'jump' }),
      move: (p, info) => log.push(['move', p, Boolean(info.jump)]),
      end: (p, info) => log.push(['end', p, info.jump]),
      tap: () => log.push(['tap']),
    });
    send(f.svg, 'pointerdown', 300, 40);
    send(f.svg, 'pointerup', 301, 40);
    expect(log).toEqual([
      ['move', [300, 40], true],
      ['end', [300, 40], true],
    ]);
  });

  it('cancel never reads the event’s coordinates; it uses the last delivered point', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const r = recorder('a');
    h.register(r.g);
    send(f.svg, 'pointerdown', 10, 10);
    send(f.svg, 'pointermove', 40, 10);
    const ev = pointerEvent('pointercancel', {});
    Object.defineProperty(ev, 'clientX', {
      get() {
        throw new Error('read');
      },
    });
    Object.defineProperty(ev, 'clientY', {
      get() {
        throw new Error('read');
      },
    });
    expect(() => f.svg.dispatchEvent(ev)).not.toThrow();
    expect(r.log.at(-1)).toEqual(['cancel', [40, 10]]);
    expect(h.held()).toBeNull();
    expect(h.cancel()).toBe(false);
  });

  it('h.cancel() (Escape, a window opening) cancels the held gesture', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const r = recorder('a');
    h.register(r.g);
    send(f.svg, 'pointerdown', 10, 10);
    send(f.svg, 'pointermove', 30, 10);
    expect(h.busy()).toBe(true);
    expect(h.cancel()).toBe(true);
    expect(r.log.at(-1)).toEqual(['cancel', [30, 10]]);
    send(f.svg, 'pointerup', 30, 10); // the late release changes nothing
    expect(r.log.at(-1)[0]).toBe('cancel');
    expect(h.busy()).toBe(false);
  });

  it('the release is heard on window too (a refused capture)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const r = recorder('a');
    h.register(r.g);
    send(f.svg, 'pointerdown', 10, 10);
    send(f.svg, 'pointermove', 40, 10);
    window.dispatchEvent(pointerEvent('pointerup', { clientX: 40, clientY: 10 }));
    expect(r.log.at(-1)[0]).toBe('end');
  });

  it("tapOn: 'down' taps on the press and holds nothing", () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const taps = [];
    h.register({ id: 't', tapOn: 'down', zone: () => true, tap: (at) => taps.push(at) });
    send(f.svg, 'pointerdown', 12, 34);
    expect(taps).toEqual([[12, 34]]);
    expect(h.held()).toBeNull();
  });
});

describe('session — hit test', () => {
  it('a [data-<P>-hand] node wins, with its arg; the drag layer never counts; then zones by priority', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const seen = [];
    const mk = (id, priority, zone) =>
      h.register({ id, priority, zone, start: (at, info) => seen.push([id, info.arg]) && { offset: 'centre' } });
    mk('knob');
    mk('low', 0, () => true);
    mk('high', 5, (at) => (at[0] > 500 ? 'right' : false));
    const knob = el('circle', { 'data-fk-hand': 'knob:3' });
    f.pieces.appendChild(knob);
    const ghost = el('circle', { 'data-fk-hand': 'knob:9' });
    f.drag.appendChild(ghost);
    for (const [node, x] of [
      [knob, 10],
      [ghost, 10],
      [f.svg, 600],
      [f.svg, 100],
    ]) {
      send(node, 'pointerdown', x, 10);
      send(f.svg, 'pointerup', x, 10);
    }
    expect(seen).toEqual([
      ['knob', '3'],
      ['low', undefined],
      ['high', 'right'],
      ['low', undefined],
    ]);
  });

  it('start() → false refuses the press: nothing captured, nothing held', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    h.register({ id: 'no', zone: () => true, start: () => false });
    send(f.svg, 'pointerdown', 1, 1);
    expect(h.held()).toBeNull();
    expect(f.svg.captured).toBeNull();
  });

  it('a press captures on the svg, marks it held, freezes, and plays pick', () => {
    const f = fakeEnv();
    const frozen = [];
    const h = createHand(f.env, { freeze: (on) => frozen.push(on) });
    h.register(recorder('a').g);
    send(f.svg, 'pointerdown', 1, 1);
    expect(f.svg.captured).toBe(1);
    expect(f.svg.classList.contains('is-held')).toBe(true);
    expect(f.played).toEqual(['tap']);
    send(f.svg, 'pointerup', 1, 1);
    expect(f.svg.classList.contains('is-held')).toBe(false);
    expect(frozen).toEqual([true, false]);
  });
});

describe('session — glides, locks, flush, keys, disposal', () => {
  it('re-pick during a glide: the glide lands at once, then the piece is taken', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const st = { at: [100, 100], glide: [] };
    h.register({
      id: 'p',
      zone: (at) => Math.hypot(at[0] - st.at[0], at[1] - st.at[1]) < 40,
      start: () => ({ offset: 'keep', at: st.at }),
      move: (p) => {
        st.at = p;
      },
      end: (p) => {
        h.glide('p', p, [100, 100], (q) => {
          st.at = q;
          st.glide.push(q);
        });
      },
    });
    send(f.svg, 'pointerdown', 100, 100);
    send(f.svg, 'pointermove', 400, 100);
    send(f.svg, 'pointerup', 400, 100);
    expect(h.busy()).toBe(true); // gliding
    expect(st.glide).toHaveLength(1); // the first step only: the others wait in `later`
    send(f.svg, 'pointerdown', 100, 100); // where the piece is going: it lands, then is taken
    expect(st.glide.at(-1)).toEqual([100, 100]);
    expect(h.held()?.id).toBe('p');
    f.run(); // the stale steps run as no-ops
    expect(st.glide.at(-1)).toEqual([100, 100]);
    expect(st.glide).toHaveLength(2);
  });

  it('lockAll freezes every gesture and cancels the held one; a gesture lock too', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const r = recorder('a');
    const reg = h.register(r.g);
    send(f.svg, 'pointerdown', 10, 10);
    send(f.svg, 'pointermove', 50, 10);
    h.lockAll(true);
    expect(r.log.at(-1)[0]).toBe('cancel');
    expect(h.attrs('a')).toContain('aria-disabled="true"');
    send(f.svg, 'pointerdown', 10, 10);
    expect(r.log.filter((x) => x[0] === 'start')).toHaveLength(1);
    expect(h.key({ key: 'ArrowRight' })).toBe(false);
    h.lockAll(false);
    reg.lock(true);
    expect(reg.locked()).toBe(true);
    send(f.svg, 'pointerdown', 10, 10);
    expect(r.log.filter((x) => x[0] === 'start')).toHaveLength(1);
    reg.lock(false);
    send(f.svg, 'pointerdown', 10, 10);
    expect(r.log.filter((x) => x[0] === 'start')).toHaveLength(2);
  });

  it('flush runs before every press and key (pending typed twins, P2)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const order = [];
    h.hook('flush', () => order.push('flush'));
    h.register({ ...recorder('a').g, start: () => order.push('start') && { offset: 'centre' }, key: () => true });
    send(f.svg, 'pointerdown', 1, 1);
    expect(order).toEqual(['flush', 'start']);
    h.key({ key: 'ArrowUp' });
    expect(order).toEqual(['flush', 'start', 'flush']);
  });

  it('keys: the hooks first, then the focused gesture, else the only one', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    const got = [];
    h.register({ id: 'a', key: (e) => got.push(['a', e.key]) > 0 });
    expect(h.key({ key: 'ArrowLeft' })).toBe(true); // the only gesture
    h.register({ id: 'b', key: (e) => got.push(['b', e.key]) > 0 });
    expect(h.key({ key: 'x' })).toBe(false); // two gestures, none focused
    h.focus('b');
    expect(h.key({ key: 'ArrowRight' })).toBe(true);
    const off = h.hook('key', (e) => e.key === 'Tab');
    expect(h.key({ key: 'Tab' })).toBe(true);
    off();
    expect(got).toEqual([
      ['a', 'ArrowLeft'],
      ['b', 'ArrowRight'],
    ]);
  });

  it('attrs gives the hand id, role and aria for the world to paste', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    h.register({
      id: 'k',
      role: 'slider',
      label: 'Butée « 1 »',
      aria: () => ({ valuemin: 0, valuemax: 10, valuenow: 3 }),
    });
    expect(h.attrs('k', 2)).toBe(
      'data-fk-hand="k:2" role="slider" aria-label="Butée « 1 »" aria-valuemin="0" aria-valuemax="10" aria-valuenow="3"',
    );
  });

  it('no click listener is ever registered (P6, C7); dispose removes every listener', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    expect(f.added).not.toContain('click');
    expect(f.added).toEqual(expect.arrayContaining(['pointerdown', 'pointermove', 'pointerup', 'pointercancel']));
    const r = recorder('a');
    h.register(r.g);
    h.dispose();
    send(f.svg, 'pointerdown', 1, 1);
    expect(r.log).toEqual([]);
    expect(f.svg.listeners).toEqual([]);
  });

  it('one tick per pointer event at most (§5.9)', () => {
    const f = fakeEnv();
    const h = createHand(f.env);
    h.register({
      id: 'a',
      zone: () => true,
      start: () => ({ offset: 'centre' }),
      move: () => {
        h.sound.tick(1);
        h.sound.tick(1);
      },
    });
    send(f.svg, 'pointerdown', 0, 0);
    send(f.svg, 'pointermove', 50, 0);
    send(f.svg, 'pointermove', 90, 0);
    expect(f.played.filter((s) => s === 'up')).toHaveLength(2);
  });
});

describe('session — on the real tape (the place env)', () => {
  it('live: points are quantised and thinned as the tape thins them; the tail comes before the release', () => {
    const seen = [];
    const run = stageRun({
      rect: { left: 0, top: 0, width: 960 },
      build: ({ hand }) => {
        hand.register({
          id: 's',
          zone: () => true,
          start: (at) => seen.push(['d', at]) && { offset: 'centre' },
          move: (p) => seen.push(['m', p]),
          end: (p) => seen.push(['r', p]),
        });
        return { state: () => seen };
      },
    });
    run.drive([
      { t: 'd', u: [400.4, 400.4] },
      { t: 'm', u: [410, 400] }, // dropped (10 from the press)
      { t: 'm', u: [430.2, 400] }, // kept (≥ 24)
      { t: 'm', u: [440.7, 400] }, // dropped: the tail
      { t: 'r', u: [441.2, 400] },
    ]);
    expect(seen).toEqual([
      ['d', [100, 100]],
      ['m', [107.5, 100]],
      ['m', [110.25, 100]],
      ['r', [110.25, 100]],
    ]);
    expect(run.played).toContain('tap');
  });

  it('without ctx.replaying, a made-up event is taken for a replay (no thinning), a trusted one is thinned', () => {
    const seen = [];
    const run = stageRun({
      rect: { left: 0, top: 0, width: 960 },
      ctx: { replaying: undefined },
      build: ({ hand }) => {
        hand.register({ id: 's', zone: () => true, start: () => ({ offset: 'centre' }), move: (p) => seen.push(p) });
        return { state: () => seen };
      },
    });
    run.point('d', [400, 400], run.dom.svg, { isTrusted: true });
    run.point('m', [410, 400], run.dom.svg, { isTrusted: true });
    expect(seen).toEqual([]); // thinned (and inside the tape's step)
    run.point('m', [441, 400], run.dom.svg, { isTrusted: true });
    expect(seen).toEqual([[110.25, 100]]); // 41 from the press: kept
    run.point('m', [446, 400], run.dom.svg, { isTrusted: false }); // 5 from the last kept: a live hand would drop it
    expect(seen).toEqual([
      [110.25, 100],
      [111.5, 100],
    ]);
  });
});
