// KIT2D GESTURES S4b — core/keys.js: the keyboard path (§5.5, C8): keymap, direction-aware arrows, hop, focus model.
import { describe, expect, it } from 'vitest';
import { ARROWS, arrowDir, attachKeys, hopTarget, isTyping, keyAction, typeInto, valueKeys } from '../core/keys';
import { createHand } from '../core/session';

/** A bare env: no DOM, no window; `later` is a queue. */
function bareEnv() {
  const svg = {
    isConnected: true,
    addEventListener() {},
    removeEventListener() {},
    classList: { add() {}, remove() {} },
  };
  const queue = [];
  const announced = [];
  const layers = {};
  return {
    env: {
      kind: 'place',
      prefix: 'kb',
      svg,
      tape: null,
      units: () => null,
      toSvg: (e) => [e.clientX, e.clientY],
      on: () => () => {},
      later: (fn) => queue.push(fn),
      replaying: () => false,
      sfx: {},
      touch() {},
      layer: (name, m) => {
        layers[name] = m;
      },
      announce: (t) => announced.push(t),
      dispose() {},
    },
    queue,
    announced,
    layers,
  };
}

const key = (k, o = {}) => ({ key: k, shiftKey: false, repeat: false, target: { tagName: 'BODY' }, ...o });

/** A dial-like value for valueKeys: integer steps between 0 and 20. */
function counter(v0 = 5, { tangent = [1, 0] } = {}) {
  const log = [];
  const c = {
    v: v0,
    log,
    nudge(k, src) {
      c.v = Math.max(0, Math.min(20, c.v + k));
      log.push([k, src]);
    },
    toBounds(to, src) {
      c.v = to === 'min' ? 0 : 20;
      log.push([to, src]);
    },
    tangent: () => tangent,
  };
  return c;
}

describe('keys — the keymap (pure)', () => {
  it('maps every key of §5.5', () => {
    expect(keyAction(key('ArrowRight'))).toEqual({ act: 'step', dir: 1, mult: 1, arrow: [1, 0] });
    expect(keyAction(key('ArrowLeft', { shiftKey: true }), { big: 5 })).toEqual({
      act: 'step',
      dir: -1,
      mult: 5,
      arrow: [-1, 0],
    });
    expect(keyAction(key('PageUp'))).toMatchObject({ act: 'step', dir: 1, mult: 10 });
    expect(keyAction(key('PageDown'))).toMatchObject({ act: 'step', dir: -1, mult: 10 });
    expect(keyAction(key('Home'))).toEqual({ act: 'bound', to: 'min' });
    expect(keyAction(key('End'))).toEqual({ act: 'bound', to: 'max' });
    expect(keyAction(key(' '))).toEqual({ act: 'press' });
    expect(keyAction(key('Enter'))).toEqual({ act: 'enter' });
    expect(keyAction(key('Escape'))).toEqual({ act: 'escape' });
    expect(keyAction(key('Tab'))).toEqual({ act: 'tab', dir: 1 });
    expect(keyAction(key('Tab', { shiftKey: true }))).toEqual({ act: 'tab', dir: -1 });
    expect(keyAction(key('r'))).toEqual({ act: 'turn', dir: 1 });
    expect(keyAction(key('R', { shiftKey: true }))).toEqual({ act: 'turn', dir: -1 });
    expect(keyAction(key('f'))).toEqual({ act: 'flip' });
    expect(keyAction(key('7'))).toEqual({ act: 'digit', n: 7, ch: '7' });
    expect(keyAction(key('0'))).toEqual({ act: 'digit', n: 0, ch: '0' });
    for (const ch of [',', '.', '-', '−', '/']) expect(keyAction(key(ch))).toEqual({ act: 'type', ch });
    expect(keyAction(key('Delete'))).toEqual({ act: 'remove' });
    expect(keyAction(key('Backspace'))).toEqual({ act: 'remove' });
  });

  it('leaves the browser its shortcuts and unknown keys', () => {
    expect(keyAction(key('r', { ctrlKey: true }))).toBeNull();
    expect(keyAction(key('ArrowLeft', { altKey: true }))).toBeNull();
    expect(keyAction(key('c', { metaKey: true }))).toBeNull();
    expect(keyAction(key('x'))).toBeNull();
    expect(keyAction(key('F5'))).toBeNull();
    expect(keyAction(null)).toBeNull();
  });

  it('a repeat is one more step, the same as a press (no held-key state)', () => {
    expect(keyAction(key('ArrowUp', { repeat: true }))).toEqual(keyAction(key('ArrowUp')));
  });
});

describe('keys — direction-aware arrows', () => {
  it('a horizontal ruler: → and ↑ increase, ← and ↓ decrease', () => {
    expect(['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown'].map((k) => arrowDir(k, [1, 0]))).toEqual([1, 1, -1, -1]);
  });

  it('a vertical ruler going up: ↑ increases', () => {
    expect(arrowDir('ArrowUp', [0, -1])).toBe(1);
    expect(arrowDir('ArrowDown', [0, -1])).toBe(-1);
    expect(arrowDir('ArrowRight', [0, -1])).toBe(1); // perpendicular: the slider convention
  });

  it('a ruler going DOWN the screen: ↓ increases', () => {
    expect(arrowDir('ArrowDown', [0, 1])).toBe(1);
    expect(arrowDir('ArrowUp', [0, 1])).toBe(-1);
  });

  it('a ray pointing down-left: ← and ↓ increase, → and ↑ decrease', () => {
    const t = [-Math.SQRT1_2, Math.SQRT1_2];
    expect(arrowDir('ArrowLeft', t)).toBe(1);
    expect(arrowDir('ArrowDown', t)).toBe(1);
    expect(arrowDir('ArrowRight', t)).toBe(-1);
    expect(arrowDir('ArrowUp', t)).toBe(-1);
  });

  it('a scale growing leftwards: ← increases', () => {
    expect(arrowDir('ArrowLeft', [-1, 0])).toBe(1);
    expect(arrowDir('ArrowRight', [-1, 0])).toBe(-1);
  });

  it('a tangent within EPS of perpendicular counts as perpendicular', () => {
    expect(arrowDir('ArrowUp', [1, 1e-12])).toBe(1);
    expect(arrowDir('ArrowDown', [1, -1e-12])).toBe(-1);
  });

  it('not an arrow: 0', () => {
    expect(arrowDir('Enter', [1, 0])).toBe(0);
    expect(Object.keys(ARROWS)).toHaveLength(4);
  });
});

describe('keys — hop to the next target in a direction', () => {
  const targets = [
    [100, 100], // 0
    [300, 100], // 1 right, level
    [200, 120], // 2 right, a little low: nearer
    [100, 300], // 3 below
    { centre: [400, 400] }, // 4 a region-like target
    { c: [-50, 100] }, // 5 left
  ];

  it('picks the nearest one ahead, weighting the sideways offset', () => {
    expect(hopTarget([100, 100], targets, ARROWS.ArrowRight)).toBe(2);
    expect(hopTarget([100, 100], targets, ARROWS.ArrowDown)).toBe(3);
    expect(hopTarget([100, 100], targets, ARROWS.ArrowLeft)).toBe(5);
    expect(hopTarget([300, 300], targets, ARROWS.ArrowDown)).toBe(4);
  });

  it('nothing ahead: −1 (the piece stays, it never wraps)', () => {
    expect(hopTarget([100, 100], targets, ARROWS.ArrowUp)).toBe(-1);
    expect(hopTarget([100, 100], targets, null)).toBe(-1);
  });

  it('skip() leaves out taken targets', () => {
    expect(hopTarget([100, 100], targets, ARROWS.ArrowRight, { skip: (t, i) => i === 2 })).toBe(1);
  });

  it('a tie goes to the first listed', () => {
    expect(
      hopTarget(
        [0, 0],
        [
          [10, 5],
          [10, -5],
        ],
        ARROWS.ArrowRight,
      ),
    ).toBe(0);
  });
});

describe('keys — valueKeys over a dial-like value', () => {
  it('steps, big steps and bounds, all with source « key »', () => {
    const c = counter(5);
    const k = valueKeys(c, { big: 5 });
    expect(k(key('ArrowRight'))).toBe(true);
    expect(c.v).toBe(6);
    k(key('ArrowLeft', { shiftKey: true }));
    expect(c.v).toBe(1);
    k(key('End'));
    expect(c.v).toBe(20);
    k(key('Home'));
    expect(c.v).toBe(0);
    k(key('PageUp'));
    expect(c.v).toBe(5);
    expect(c.log.every(([, src]) => src === 'key')).toBe(true);
  });

  it('follows the track on screen: ↑ on a vertical ruler going up', () => {
    const c = counter(5, { tangent: [0, -1] });
    const k = valueKeys(c);
    k(key('ArrowUp'));
    expect(c.v).toBe(6);
    k(key('ArrowDown'));
    k(key('ArrowDown'));
    expect(c.v).toBe(4);
  });

  it('Space, Enter, R, F, Delete reach the verb; without a handler they are not consumed', () => {
    const seen = [];
    const c = counter();
    const k = valueKeys(c, {
      onPress: () => seen.push('press'),
      onEnter: () => seen.push('enter'),
      onTurn: (d) => seen.push(`turn${d}`),
      onFlip: () => seen.push('flip'),
      onRemove: () => seen.push('remove'),
      onDigit: (n) => seen.push(`bin${n}`) > 0,
    });
    for (const e of [key(' '), key('Enter'), key('r'), key('R', { shiftKey: true }), key('f'), key('Delete'), key('3')])
      expect(k(e)).toBe(true);
    expect(seen).toEqual(['press', 'enter', 'turn1', 'turn-1', 'flip', 'remove', 'bin3']);
    const bare = valueKeys(counter());
    for (const e of [key(' '), key('Enter'), key('r'), key('f'), key('Delete'), key('3'), key('x')])
      expect(bare(e)).toBe(false);
  });

  it("the verb's own keys are read first", () => {
    const c = counter(5);
    const k = valueKeys(c, { keys: { ArrowRight: () => true } });
    expect(k(key('ArrowRight'))).toBe(true);
    expect(c.v).toBe(5);
  });
});

describe('keys — typing outside a field', () => {
  it('isTyping: inputs, textareas, selects, contenteditable', () => {
    expect(isTyping({ target: { tagName: 'INPUT' } })).toBe(true);
    expect(isTyping({ target: { tagName: 'textarea' } })).toBe(true);
    expect(isTyping({ target: { tagName: 'SELECT' } })).toBe(true);
    expect(isTyping({ target: { tagName: 'DIV', isContentEditable: true } })).toBe(true);
    expect(isTyping({ target: { tagName: 'svg' } })).toBe(false);
    expect(isTyping({})).toBe(false);
  });

  it('typeInto appends and focuses, dispatching nothing', () => {
    const f = {
      value: '1',
      focused: false,
      caret: null,
      focus() {
        f.focused = true;
      },
      setSelectionRange(a, b) {
        f.caret = [a, b];
      },
      dispatchEvent() {
        throw new Error('no event may be dispatched (C7)');
      },
    };
    typeInto(f, '2');
    expect(f.value).toBe('12');
    expect(f.focused).toBe(true);
    expect(f.caret).toEqual([2, 2]);
    expect(typeInto(null, '3')).toBeNull();
  });
});

describe('keys — the focus model on a session', () => {
  function scene(gs, opts) {
    const b = bareEnv();
    const h = createHand(b.env, opts);
    const logs = {};
    for (const g of gs) {
      logs[g.id] = [];
      h.register({ key: (e) => logs[g.id].push(e.key) > 0, ...g });
    }
    const k = attachKeys(h);
    return { h, k, logs, b };
  }

  it('Tab is the page’s while nothing is focused; the first arrow enters the scene, then Tab cycles and wraps', () => {
    const { h, k, logs } = scene([{ id: 'a' }, { id: 'b' }, { id: 'c', focusable: false }]);
    expect(h.key(key('Tab'))).toBe(false);
    expect(h.focused()).toBeNull();
    expect(h.key(key('ArrowRight'))).toBe(true); // enters only
    expect(k.item()).toEqual({ id: 'a', arg: undefined });
    expect(logs.a).toEqual([]);
    expect(h.key(key('ArrowRight'))).toBe(true); // now it acts
    expect(logs.a).toEqual(['ArrowRight']);
    expect(h.key(key('Tab'))).toBe(true);
    expect(h.focused()).toBe('b');
    expect(h.key(key('Tab'))).toBe(true); // c is not focusable: back to a
    expect(h.focused()).toBe('a');
    expect(h.key(key('Tab', { shiftKey: true }))).toBe(true);
    expect(h.focused()).toBe('b');
  });

  it('Tab visits the items of a gesture (pieces), in order', () => {
    const { h, k } = scene([
      { id: 'pieces', items: () => ['p1', 'p2'] },
      { id: 'knob' },
      { id: 'empty', items: () => [] },
    ]);
    k.focus('pieces', 'p1');
    const seen = [];
    for (let i = 0; i < 4; i += 1) {
      h.key(key('Tab'));
      seen.push(k.item());
    }
    expect(seen).toEqual([
      { id: 'pieces', arg: 'p2' },
      { id: 'knob', arg: undefined },
      { id: 'pieces', arg: 'p1' },
      { id: 'pieces', arg: 'p2' },
    ]);
  });

  it('one gesture only: the arrows act at once, without Tab (the session’s routing)', () => {
    const { h, logs } = scene([{ id: 'solo' }]);
    expect(h.key(key('ArrowUp'))).toBe(true);
    expect(logs.solo).toEqual(['ArrowUp']);
  });

  it('Escape: the gesture first (a carried piece), else the focus leaves and the next Tab is the page’s', () => {
    let carrying = true;
    const { h, k } = scene([
      { id: 'a', key: (e) => (e.key === 'Escape' && carrying ? !(carrying = false) : false) },
      { id: 'b' },
    ]);
    k.focus('a');
    expect(h.key(key('Escape'))).toBe(true); // the piece glides back
    expect(carrying).toBe(false);
    expect(h.focused()).toBe('a');
    expect(h.key(key('Escape'))).toBe(true); // then the focus leaves
    expect(h.focused()).toBeNull();
    expect(h.key(key('Tab'))).toBe(false);
    expect(h.key(key('Escape'))).toBe(false);
  });

  it('digits go to the twin field of the focused gesture, unless it owns its digits', () => {
    const field = { value: '', focus() {}, setSelectionRange() {} };
    const typed = [];
    const binLog = [];
    const { h, k } = scene([
      { id: 'len', twinField: () => field, twinTyped: (t) => typed.push(t) },
      { id: 'bins', ownDigits: true, key: (e) => binLog.push(e.key) > 0 },
    ]);
    k.focus('len');
    h.key(key('1'));
    h.key(key(','));
    h.key(key('5'));
    expect(field.value).toBe('1,5');
    expect(typed).toEqual(['1', '1,', '1,5']);
    k.focus('bins');
    expect(h.key(key('2'))).toBe(true);
    expect(binLog).toEqual(['2']);
    expect(field.value).toBe('1,5');
  });

  it('a key typed inside a field never moves a value gesture', () => {
    const c = counter(5);
    const b = bareEnv();
    const h = createHand(b.env);
    h.register({ id: 'solo', key: valueKeys(c) });
    attachKeys(h);
    expect(h.key(key('ArrowUp', { target: { tagName: 'INPUT' } }))).toBe(false);
    expect(h.key(key('7', { target: { tagName: 'INPUT' } }))).toBe(false);
    expect(c.v).toBe(5);
    expect(h.key(key('ArrowUp'))).toBe(true);
    expect(c.v).toBe(6);
  });

  it('a press focuses a gesture: its item is then unknown until the verb names it', () => {
    const { h, k } = scene([{ id: 'a', items: () => [1, 2] }, { id: 'b' }]);
    k.focus('a', 2);
    h.focus('b'); // what session.js does on a press
    expect(k.item()).toEqual({ id: 'b', arg: undefined });
  });

  it('not live: no key at all; dispose removes the hook', () => {
    let live = false;
    const { h, k, logs } = scene([{ id: 'a' }, { id: 'b' }], { live: () => live });
    expect(h.key(key('ArrowRight'))).toBe(false);
    live = true;
    k.dispose();
    expect(h.key(key('ArrowRight'))).toBe(false); // no hook: no entry, and no focused / only gesture
    expect(logs.a).toEqual([]);
  });

  it('focus changes repaint the hand (so the overlay ring follows)', () => {
    const b = bareEnv();
    const h = createHand(b.env);
    h.register({ id: 'a' });
    h.register({ id: 'b' });
    let paints = 0;
    h.hook('paint', () => {
      paints += 1;
    });
    const k = attachKeys(h);
    k.focus('a');
    h.key(key('Tab'));
    expect(paints).toBe(2);
  });
});
