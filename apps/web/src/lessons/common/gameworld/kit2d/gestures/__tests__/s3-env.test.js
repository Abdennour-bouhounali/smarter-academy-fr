// KIT2D GESTURES S3 — core/env.js: the only door to the outside (§5.1, P5, C5).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { envForBench, envForPlace, viewBoxOf } from '../core/env';
import { el, installDom, makeScene, pointerEvent } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

const ctxOf = (extra = {}) => {
  const planned = [];
  return {
    planned,
    ctx: {
      prefix: 'tq',
      later: (fn, ms) => planned.push([fn, ms]),
      rand: () => 0.25,
      sfx: { tap: () => {} },
      touch: () => planned.push(['touch']),
      field: () => 'field',
      button: () => 'button',
      say: () => {},
      ...extra,
    },
  };
};

describe('env — a place', () => {
  it('points: quantised from the scene box, by the pure formula', () => {
    const dom = makeScene({ rect: { left: 100, top: 50, width: 480 } });
    const env = envForPlace(ctxOf().ctx, dom.sc);
    expect(env.kind).toBe('place');
    expect(env.tape).toMatchObject({ units: 3840, step: 24, box: dom.box, view: [0, 0, 960, 712] });
    // 480 px wide: 8 units a pixel; (100 + 60.06, 50 + 30.01) → units (480.48, 240.08) → rounded (480, 240) → /4
    expect(env.units({ clientX: 160.06, clientY: 80.01 })[0]).toBeCloseTo(480.48, 9);
    expect(env.toSvg({ clientX: 160.06, clientY: 80.01 })).toEqual([120, 60]);
  });

  it('later, rand, sfx, touch, field, button, replaying come from ctx', () => {
    const { ctx, planned } = ctxOf({ replaying: () => true });
    const env = envForPlace(ctx, makeScene().sc);
    env.later(() => {}, 26);
    env.touch();
    expect(planned.map((p) => p[1] ?? p[0])).toEqual([26, 'touch']);
    expect(env.rand()).toBe(0.25);
    expect(env.field()).toBe('field');
    expect(env.replaying()).toBe(true);
  });

  it('without ctx.replaying: an event the page did not make is a replay, his hand is not', () => {
    const env = envForPlace(ctxOf().ctx, makeScene().sc);
    expect(env.replaying({ isTrusted: false })).toBe(true);
    expect(env.replaying({ isTrusted: true })).toBe(false);
  });

  it('on: its own remover list; a handler does nothing once the svg is gone (P5); dispose removes all', () => {
    const dom = makeScene();
    const env = envForPlace(ctxOf().ctx, dom.sc);
    const got = [];
    env.on(dom.svg, 'pointerdown', () => got.push('svg'));
    const off = env.on(window, 'keydown', () => got.push('win'));
    dom.svg.dispatchEvent(pointerEvent('pointerdown'));
    window.dispatchEvent(pointerEvent('keydown'));
    off();
    off(); // idempotent
    window.dispatchEvent(pointerEvent('keydown'));
    expect(got).toEqual(['svg', 'win']);
    dom.root.connectedRoot = false; // the place was redrawn away
    dom.svg.dispatchEvent(pointerEvent('pointerdown'));
    expect(got).toEqual(['svg', 'win']);
    dom.root.connectedRoot = true;
    env.dispose();
    dom.svg.dispatchEvent(pointerEvent('pointerdown'));
    expect(got).toEqual(['svg', 'win']);
    expect(dom.svg.listeners).toEqual([]);
  });

  it("layer('hand') is made only when written, as the svg's LAST child (no recorded node moves, C5)", () => {
    const dom = makeScene();
    const before = [...dom.svg.children];
    const env = envForPlace(ctxOf().ctx, dom.sc);
    expect(dom.svg.children).toEqual(before);
    env.layer('hand', '<circle/>');
    expect(dom.svg.children.slice(0, before.length)).toEqual(before);
    const hand = dom.svg.children.at(-1);
    expect(hand.getAttribute('data-tq-layer')).toBe('hand');
    expect(hand.getAttribute('pointer-events')).toBe('none');
    expect(hand.innerHTML).toBe('<circle/>');
    env.layer('hand', '');
    expect(dom.svg.children.filter((c) => c.getAttribute('data-tq-layer') === 'hand')).toHaveLength(1);
    env.layer('drag', '<g/>');
    expect(dom.layers.drag.innerHTML).toBe('<g/>');
  });

  it('viewBoxOf: baseVal, the attribute, or the kit’s 960 × 712', () => {
    expect(viewBoxOf({ viewBox: { baseVal: { x: 0, y: 0, width: 800, height: 600 } } })).toEqual([0, 0, 800, 600]);
    expect(viewBoxOf(el('svg', { viewBox: '-10, 5 300 200' }))).toEqual([-10, 5, 300, 200]);
    expect(viewBoxOf(el('svg'))).toEqual([0, 0, 960, 712]);
  });
});

describe('env — a bench (off the tape)', () => {
  it('toView points, no quantisation, never replaying, no chance unless given', () => {
    const svg = el('svg');
    const root = el('div', {}, svg);
    root.connectedRoot = true;
    const env = envForBench(svg, (x, y) => [x / 2, y / 2], { prefix: 'kb' });
    expect(env.kind).toBe('bench');
    expect(env.tape).toBeNull();
    expect(env.units()).toBeNull();
    expect(env.toSvg({ clientX: 10.5, clientY: 3 })).toEqual([5.25, 1.5]);
    expect(env.replaying()).toBe(false);
    expect(env.rand).toBeUndefined();
    expect(envForBench(svg, () => [0, 0], { rand: () => 0.5 }).rand()).toBe(0.5);
  });

  it('later is a real timer that dies with the bench', async () => {
    const svg = el('svg');
    const root = el('div', {}, svg);
    root.connectedRoot = true;
    const env = envForBench(svg, () => [0, 0]);
    const got = [];
    env.later(() => got.push(1), 1);
    env.later(() => got.push(2), 1);
    await new Promise((r) => {
      env.later(r, 5);
    });
    expect(got).toEqual([1, 2]);
    env.later(() => got.push(3), 1);
    env.dispose();
    await new Promise((r) => {
      setTimeout(r, 10);
    });
    expect(got).toEqual([1, 2]);
  });
});
