// KIT2D GESTURES S4b — core/overlay.js: the neutral marks, as explicit snapshots (§5.9, §10 « overlay snapshot »).
import { describe, expect, it } from 'vitest';
import { circle, polygon, rect, union, capsule } from '../geom/region';
import { arc, attachOverlay, band, createOverlay, ghost, guide, halo, n, outline, plate, ring } from '../core/overlay';
import { attachKeys } from '../core/keys';
import { createHand } from '../core/session';

function bareEnv(prefix = 'ov') {
  const layers = { writes: 0 };
  const svg = {
    isConnected: true,
    addEventListener() {},
    removeEventListener() {},
    classList: { add() {}, remove() {} },
  };
  return {
    layers,
    env: {
      kind: 'place',
      prefix,
      svg,
      tape: null,
      units: () => null,
      toSvg: (e) => [e.clientX, e.clientY],
      on: () => () => {},
      later: () => {},
      replaying: () => false,
      sfx: {},
      touch() {},
      layer(name, m) {
        layers[name] = m;
        layers.writes += 1;
      },
      announce() {},
      dispose() {},
    },
  };
}

describe('overlay — the pure builders (snapshots)', () => {
  it('numbers: 2 decimals at most, no -0', () => {
    expect(n(1 / 3)).toBe('0.33');
    expect(n(-0)).toBe('0');
    expect(n(-0.001)).toBe('0');
    expect(n(12)).toBe('12');
  });

  it('ring around a point, a circle, a box', () => {
    expect(ring([100, 50], { P: 'xx' })).toBe('<circle class="xx-hand-ring k2-hand-ring" cx="100" cy="50" r="28"/>');
    expect(ring(circle([10, 10], 20))).toBe('<circle class="k2-hand-ring k2-hand-ring" cx="10" cy="10" r="26"/>');
    expect(ring(rect(0, 0, 40, 20), { pad: 4 })).toBe(
      '<rect class="k2-hand-ring k2-hand-ring" x="-4" y="-4" width="48" height="28" rx="4"/>',
    );
    expect(ring({ bbox: [0, 0, 10, 10] }, { pad: 0 })).toBe(
      '<rect class="k2-hand-ring k2-hand-ring" x="0" y="0" width="10" height="10" rx="0"/>',
    );
  });

  it('halo: the region’s own shape', () => {
    expect(halo(rect(10, 20, 100, 50), { P: 'hg' })).toBe(
      '<g class="hg-hand-halo k2-hand-halo"><rect class="hg-hand-halo-shape" x="10" y="20" width="100" height="50"/></g>',
    );
    expect(
      halo(
        polygon([
          [0, 0],
          [30, 0],
          [0, 40],
        ]),
        { P: 'hg' },
      ),
    ).toBe('<g class="hg-hand-halo k2-hand-halo"><polygon class="hg-hand-halo-shape" points="0,0 30,0 0,40"/></g>');
    expect(halo(union(circle([0, 0], 5), rect(10, 10, 5, 5)), { P: 'hg' })).toBe(
      '<g class="hg-hand-halo k2-hand-halo"><circle class="hg-hand-halo-shape" cx="0" cy="0" r="5"/>' +
        '<rect class="hg-hand-halo-shape" x="10" y="10" width="5" height="5"/></g>',
    );
    // a capsule: its box with its own round ends
    expect(outline(capsule([0, 0], [100, 0]), 'c')).toBe(
      '<rect class="c" x="-14" y="-14" width="128" height="28" rx="14"/>',
    );
  });

  it('band, guide, ghost', () => {
    expect(band([0, 0], [10.256, 5])).toBe('<line class="k2-hand-band k2-hand-band" x1="0" y1="0" x2="10.26" y2="5"/>');
    expect(guide([1, 2], [3, 4], { P: 'g' })).toBe(
      '<line class="g-hand-guide k2-hand-guide" x1="1" y1="2" x2="3" y2="4"/>',
    );
    expect(
      ghost(
        {
          points: [
            [0, 0],
            [5, 5],
          ],
        },
        { P: 'g' },
      ),
    ).toBe('<polyline class="g-hand-ghost k2-hand-ghost" points="0,0 5,5"/>');
    expect(ghost({ markup: '<circle r="3"/>' }, { P: 'g', at: [40, 50] })).toBe(
      '<g class="g-hand-ghost k2-hand-ghost" transform="translate(40 50)"><circle r="3"/></g>',
    );
    expect(ghost(circle([5, 5], 2), { P: 'g' })).toBe(
      '<g class="g-hand-ghost k2-hand-ghost"><circle class="g-hand-ghost-shape" cx="5" cy="5" r="2"/></g>',
    );
  });

  it('plate: text escaped, never markup', () => {
    expect(plate('<b>3</b> & 4', [100, 100], { P: 'p', size: 10 })).toBe(
      '<g class="p-hand-plate k2-hand-plate"><rect x="60" y="92" width="80" height="16" rx="8"/>' +
        '<text x="100" y="100" font-size="10" text-anchor="middle" dominant-baseline="central">&lt;b&gt;3&lt;/b&gt; &amp; 4</text></g>',
    );
  });

  it('arc: quarter turns exact, counter-clockwise on screen, large flag, pie, full circle', () => {
    // 0° → 90° counter-clockwise on screen: from the right to the TOP (y down), sweep-flag 0
    expect(arc([100, 100], 50, 0, 90)).toBe(
      '<path class="k2-hand-arc k2-hand-arc" d="M 150 100 A 50 50 0 0 0 100 50"/>',
    );
    // the other sense: sweep-flag 1
    expect(arc([100, 100], 50, 0, -90)).toBe(
      '<path class="k2-hand-arc k2-hand-arc" d="M 150 100 A 50 50 0 0 1 100 150"/>',
    );
    // more than half a turn: large-arc 1
    expect(arc([0, 0], 10, 0, 270)).toBe('<path class="k2-hand-arc k2-hand-arc" d="M 10 0 A 10 10 0 1 0 0 10"/>');
    expect(arc([0, 0], 10, 90, 180, { pie: true })).toBe(
      '<path class="k2-hand-arc k2-hand-arc" d="M 0 0 L 0 -10 A 10 10 0 0 0 -10 0 Z"/>',
    );
    expect(arc([1, 2], 3, 0, 360)).toBe('<circle class="k2-hand-arc k2-hand-arc" cx="1" cy="2" r="3"/>');
    expect(arc([1, 2], 3, 30, -400)).toBe('<circle class="k2-hand-arc k2-hand-arc" cx="1" cy="2" r="3"/>');
  });
});

describe('overlay — the layer', () => {
  it('paints in a fixed order, back to front, and writes only on change', () => {
    const { env, layers } = bareEnv();
    const o = createOverlay(env);
    o.set('ring', o.ring([0, 0], { r: 4, pad: 0 }));
    o.set('plate:v', o.plate('3', [0, 0], { size: 10 }));
    o.set('halo:slot-2', o.halo(rect(0, 0, 1, 1)));
    o.set('guide', o.guide([0, 0], [1, 1]));
    o.set('custom', '<g class="mine"/>');
    expect(o.paint()).toBe(true);
    const m = layers.hand;
    const order = ['ov-hand-guide', 'ov-hand-halo', 'ov-hand-plate', 'class="mine"', 'ov-hand-ring'].map((s) =>
      m.indexOf(s),
    );
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(o.paint()).toBe(false);
    expect(layers.writes).toBe(1);
    o.set('plate:v', null);
    expect(o.get('plate:v')).toBeNull();
    expect(o.paint()).toBe(true);
    o.clear();
    o.paint();
    expect(layers.hand).toBe('');
  });

  it('attachOverlay draws the focus ring of the focused piece on h.paint()', () => {
    const { env, layers } = bareEnv('fo');
    const h = createHand(env);
    h.register({ id: 'knob', ringOf: () => [200, 100] });
    h.register({ id: 'pieces', items: () => ['a', 'b'], ringOf: (arg) => (arg === 'a' ? rect(0, 0, 10, 10) : null) });
    const k = attachKeys(h);
    const o = attachOverlay(h, { focus: k.item });
    h.paint();
    expect(layers.hand).toBe('');
    k.focus('knob');
    expect(layers.hand).toBe('<circle class="fo-hand-ring k2-hand-ring" cx="200" cy="100" r="28"/>');
    k.focus('pieces', 'a');
    expect(layers.hand).toBe('<rect class="fo-hand-ring k2-hand-ring" x="-6" y="-6" width="22" height="22" rx="6"/>');
    k.focus('pieces', 'b'); // no shape for b: no ring, never a ring somewhere else
    expect(layers.hand).toBe('');
    o.set('halo', o.halo(circle([0, 0], 3)));
    k.focus(null);
    expect(layers.hand).toContain('fo-hand-halo');
    o.dispose();
    o.set('halo', null);
    h.paint();
    expect(layers.hand).toContain('fo-hand-halo'); // no longer painted by the hand
  });

  it('the world’s ringOf wins over the gesture’s', () => {
    const { env, layers } = bareEnv('w');
    const h = createHand(env);
    h.register({ id: 'k', ringOf: () => [1, 1] });
    attachOverlay(h, { ringOf: (id) => (id === 'k' ? [9, 9] : null) });
    h.focus('k');
    h.paint();
    expect(layers.hand).toContain('cx="9"');
  });
});
