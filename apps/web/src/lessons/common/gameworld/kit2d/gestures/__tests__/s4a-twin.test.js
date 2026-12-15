// KIT2D GESTURES S4a — core/twin.js: the typed twin (§5.6, P2, §10.1 twin.test).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dial } from '../core/dial';
import { twin } from '../core/twin';
import { createHand } from '../core/session';
import { el, installDom, pointerEvent } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

function fakeEnv() {
  const svg = el('svg');
  const root = el('div', {}, svg);
  root.connectedRoot = true;
  const q = [];
  const said = [];
  const env = {
    prefix: 'fk',
    svg,
    tape: null,
    units: () => null,
    toSvg: (e) => [e.clientX, e.clientY],
    on(target, type, fn, opts) {
      const h = (e) => svg.isConnected && fn(e);
      target.addEventListener(type, h, opts);
      return () => target.removeEventListener(type, h, opts);
    },
    later: (fn, ms) => q.push({ fn, ms }),
    replaying: () => false,
    sfx: {},
    touch: () => {},
    say: (text, tone) => said.push([text, tone]),
    layer: () => {},
    announce: () => {},
    dispose: () => {},
  };
  const run = () => {
    for (let n = 0; q.length && n < 1000; n += 1) q.shift().fn();
  };
  return { env, root, svg, q, said, run };
}

function fieldIn(root) {
  const input = el('input');
  input.value = '';
  const node = el('label', {}, input);
  root.appendChild(node);
  return { node, input };
}

const type = (input, text) => {
  input.value = text;
  input.dispatchEvent(new window.MouseEvent('input', { bubbles: true }));
};
const key = (input, k) => input.dispatchEvent(new window.MouseEvent('keydown', { key: k, bubbles: true }));

describe('twin — typing moves the piece', () => {
  it('fills an empty field with the dial at birth, then a settle after the pause sets the dial', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 3, min: 0, max: 200, step: 1 });
    twin(f.env, d, fld);
    expect(fld.input.value).toBe('3');
    type(fld.input, '15');
    expect(d.get()).toBe(3);
    expect(f.q.map((x) => x.ms)).toEqual([700]);
    f.run();
    expect(d.get()).toBe(15);
  });

  it('only the latest input settles; stale settles run as no-ops (the tape counts them)', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const seen = [];
    const d = dial({ value: 0, min: 0, max: 200, step: 1, onChange: (v) => seen.push(v) });
    twin(f.env, d, fld);
    type(fld.input, '1');
    type(fld.input, '15');
    type(fld.input, '150');
    expect(f.q).toHaveLength(3);
    f.run();
    expect(seen).toEqual([150]);
  });

  it('Enter and change settle at once', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 200, step: 1 });
    const t = twin(f.env, d, fld);
    type(fld.input, '42');
    key(fld.input, 'Enter');
    expect(d.get()).toBe(42);
    expect(t.pending()).toBe(false);
    type(fld.input, '43');
    fld.input.dispatchEvent(new window.MouseEvent('change', { bubbles: true }));
    expect(d.get()).toBe(43);
    f.run();
    expect(d.get()).toBe(43);
  });

  it('preview false: no settle on a pause, only Enter / change / flush', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 200, step: 1 });
    const t = twin(f.env, d, fld, { preview: false });
    type(fld.input, '12');
    f.run();
    expect(d.get()).toBe(0);
    expect(t.flush()).toBe(true);
    expect(d.get()).toBe(12);
  });
});

describe('twin — his text is his', () => {
  it('the field being typed in is never rewritten by the dial', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 200, step: 1 });
    const t = twin(f.env, d, fld);
    type(fld.input, '7');
    d.set(90, 'drag'); // another source while his text is pending
    expect(fld.input.value).toBe('7');
    expect(t.pending()).toBe(true);
  });

  it('a value the dial snaps is not written back over what he typed', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 200, step: 5 });
    const t = twin(f.env, d, fld);
    type(fld.input, '152');
    key(fld.input, 'Enter');
    expect(d.get()).toBe(150);
    expect(fld.input.value).toBe('152');
    expect(t.text()).toBe('150');
  });

  it('the drag writes the snapped value into the field when nothing is pending', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 10, step: 0.1 });
    twin(f.env, d, fld);
    d.set(0.1 + 0.2, 'drag');
    expect(fld.input.value).toBe('0,3');
  });

  it('pending text is flushed on pointerdown (through the session flush hook)', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const hand = createHand(f.env, {});
    const d = dial({ value: 0, min: 0, max: 200, step: 1 });
    const order = [];
    d.watch((v, info) => order.push([info.source, v]));
    twin(f.env, d, fld, { hand });
    hand.register({ id: 'g', zone: () => true, start: () => (order.push('start'), {}), move: () => {} });
    type(fld.input, '64');
    f.svg.dispatchEvent(pointerEvent('pointerdown', { clientX: 5, clientY: 5 }));
    expect(order).toEqual([['typed', 64], 'start']);
    hand.dispose();
  });

  it('invalid text keeps HIS text, gets is-no, and the rule is said once per generation', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 5, min: 0, max: 20, step: 1 });
    const t = twin(f.env, d, fld, { parse: 'whole' });
    type(fld.input, '3,5');
    f.run();
    expect(fld.input.value).toBe('3,5');
    expect(fld.node.classList.contains('is-no')).toBe(true);
    expect(d.get()).toBe(5);
    expect(f.said).toHaveLength(1);
    expect(f.said[0][1]).toBe('');
    key(fld.input, 'Enter'); // same generation: not said again
    t.flush();
    expect(f.said).toHaveLength(1);
    type(fld.input, '3,55'); // a new generation
    f.run();
    expect(f.said).toHaveLength(2);
    type(fld.input, '12');
    f.run();
    expect(d.get()).toBe(12);
    expect(fld.node.classList.contains('is-no')).toBe(false);
  });

  it('the rule never contains the expected value; out of bounds is refused by the dial’s bounds', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 360, step: 1 });
    twin(f.env, d, fld, { parse: 'angle' });
    type(fld.input, '400');
    f.run();
    expect(d.get()).toBe(0);
    expect(f.said[0][0]).toMatch(/de 0 à 360/);
  });

  it('an empty settle is no mistake; a locked dial disables the field', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 9, step: 1 });
    twin(f.env, d, fld, { write: false });
    expect(fld.input.value).toBe('');
    type(fld.input, '  ');
    f.run();
    expect(f.said).toEqual([]);
    d.lock(true);
    expect(fld.input.disabled).toBe(true);
  });

  it('receive: a key typed outside goes into the field and counts as an input', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 99, step: 1 });
    const t = twin(f.env, d, fld, { write: false });
    t.receive('4');
    t.receive('2');
    expect(fld.input.value).toBe('42');
    f.run();
    expect(d.get()).toBe(42);
  });

  it('onCommit after a typed value; dispose removes the listeners', () => {
    const f = fakeEnv();
    const fld = fieldIn(f.root);
    const d = dial({ value: 0, min: 0, max: 99, step: 1 });
    const got = [];
    const t = twin(f.env, d, fld, { onCommit: (v, info) => got.push([v, info.text]) });
    type(fld.input, '8');
    f.run();
    expect(got).toEqual([[8, '8']]);
    t.dispose();
    type(fld.input, '9');
    f.run();
    expect(d.get()).toBe(8);
  });
});
