// KIT2D GESTURES code/ — the blocks drawn (blocks.js), the runner (runner.js) and the hands (carry, cut, stack,
// slots, defineBlock, link) on the session, live AND replayed from kit2d's real tape (s3-tape-harness.js).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rect } from '../geom/region';
import { BLOCK, dropsOf, layout, layoutList, place, slotsOf, svgOf, textWidth } from '../code/blocks';
import { createRunner, frameAt } from '../code/runner';
import { carry } from '../code/carry';
import { blockAt, cut, nearestSeam, ribbon } from '../code/cut';
import { stack } from '../code/stack';
import { shapeFits, slots } from '../code/slots';
import { defineBlock } from '../code/defineBlock';
import { link } from '../code/link';
import { call } from '../code/ast';
import { el, installDom, stageRun, tapeEquivalence } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

const F = (d) => ({ op: 'forward', args: [d] });
/** rect width 960 at 0: a scene point (x, y) is (4x, 4y) in tape units. */
const U = (x, y) => [x * 4, y * 4];
/** A press on a node carrying `data-tq-hand`, a carry to (x, y), a release. */
const dragPath = (from, to, node, n = 12) => [
  { t: 'd', u: U(...from), target: () => node },
  ...Array.from({ length: n }, (_, i) => ({
    t: 'm',
    u: U(from[0] + ((to[0] - from[0]) * (i + 1)) / n, from[1] + ((to[1] - from[1]) * (i + 1)) / n),
  })),
  { t: 'r', u: U(...to) },
];
const tapPath = (at, node) => [
  { t: 'd', u: U(...at), target: node ? () => node : undefined },
  { t: 'r', u: U(...at) },
];

describe('blocks — Scratch shapes, every block at least 44 px high, boxes for slots and drops', () => {
  it('a stack block, a C-block with its mouth, a hat, a reporter in a slot', () => {
    const s = [
      { op: 'penDown' },
      { op: 'repeat', args: [4], body: [F(0.6), { op: 'turnRight', args: [90] }] },
      call('carré', [null]),
    ];
    const laid = place(layoutList(s), 100, 50);
    expect(laid.nodes.every((n) => n.h >= BLOCK.H)).toBe(true);
    const c = laid.nodes[1];
    expect(c.h).toBe(BLOCK.H + 2 * BLOCK.H + BLOCK.arm); // the head, two blocks in the mouth, the arm
    expect(c.mouths[0].laid.nodes[0].x).toBe(100 + BLOCK.indent);
    const slotsL = slotsOf(laid);
    expect(slotsL.map((x) => [x.path.join('.'), x.i, x.value])).toEqual([
      ['1', 0, 4],
      ['1.body.0', 0, 0.6],
      ['1.body.1', 0, 90],
      ['2', 0, null],
    ]);
    const drops = dropsOf(laid);
    expect(drops.map((d) => `${d.place.list.join('.')}#${d.place.index}`)).toEqual([
      '#0',
      '#1',
      '1.body#0',
      '1.body#1',
      '1.body#2',
      '#2',
      '#3',
    ]);
    const svg = svgOf(laid, { attrs: (p) => `data-p="${p.join('.')}"` });
    expect(svg).toContain('data-p="1.body.0"');
    expect(svg).toContain('avancer de');
    const hat = place(layout({ op: 'define', args: [] }, undefined), 0, 0);
    expect(hat.h).toBe(BLOCK.H + BLOCK.hat);
    const withExpr = place(layout({ op: 'until', args: [{ op: '>', args: [{ var: 'n' }, 3] }], body: [] }), 0, 0);
    expect(withExpr.headH).toBeGreaterThanOrEqual(BLOCK.H);
    expect(slotsOf(withExpr)[0]).toMatchObject({ kind: 'bool', filled: true });
  });
  it('a narrow form: a fixed width and the short words (a ribbon)', () => {
    const n = place(layout({ op: 'penDown' }, undefined, { short: true, w: 120, font: 15 }), 0, 0);
    expect(n.w).toBe(120);
    expect(n.font).toBe(15);
    expect(textWidth('stylo baissé', 15)).toBeLessThan(120 - 2 * BLOCK.pad);
    expect(place(layout({ op: 'penDown' }, undefined, { font: 9 }), 0, 0).font).toBe(13);
  });
});

describe('runner — a cursor over computed steps, its clock the env’s', () => {
  const fakeEnv = () => {
    const q = [];
    return {
      env: { later: (fn) => q.push(fn) },
      drain: () => {
        while (q.length) q.shift()();
      },
    };
  };
  it('play / step / back / reset / seek; skip passes control steps; onEnd once', () => {
    const steps = [{ state: 1 }, { state: 2, control: true }, { state: 3 }, { state: 4 }];
    const seen = [];
    let ends = 0;
    const { env, drain } = fakeEnv();
    const r = createRunner(env, {
      steps,
      skip: (s) => s.control,
      onStep: (k, s, i) => seen.push([k, s?.state ?? 0, i.source]),
      onEnd: () => (ends += 1),
    });
    r.step();
    r.step();
    expect(r.at()).toBe(3);
    r.back();
    expect(r.at()).toBe(1);
    r.reset();
    r.play();
    drain();
    expect(r.at()).toBe(4);
    expect(ends).toBe(1);
    expect(r.playing()).toBe(false);
    r.seek(2);
    expect(frameAt(steps, r.at(), 0)).toBe(2);
    expect(frameAt(steps, 0, 0)).toBe(0);
    expect(seen.map((x) => x[2])).toContain('play');
  });
  it('a pause drops the planned ticks (generation), a new play starts from the cursor', () => {
    const steps = [1, 2, 3, 4, 5].map((state) => ({ state }));
    const { env, drain } = fakeEnv();
    const r = createRunner(env, { steps });
    r.play();
    r.pause();
    drain();
    expect(r.at()).toBe(0);
    r.step();
    r.play();
    drain();
    expect(r.done()).toBe(true);
  });
});

describe('carry — dropped, refused, missed, tap then tap; the same live and replayed', () => {
  const build = ({ hand, sc }) => {
    const node = el('g', { 'data-tq-hand': 'blk:a' });
    sc.layers.pieces.appendChild(node);
    const st = { drops: [], refused: [], miss: 0, sel: [], ghost: 0 };
    carry(hand, {
      id: 'blk',
      piece: () => ({ at: [100, 100], ghost: (x, y) => `<g data-g="${Math.round(x)},${Math.round(y)}"/>` }),
      targets: () => [
        { id: 'good', region: rect(500, 80, 100, 44) },
        { id: 'bad', region: rect(500, 300, 100, 44), accepts: () => ({ say: 'non' }) },
      ],
      drop: (arg, t, info) => st.drops.push([arg, t.id, info.source]),
      refused: (arg, t, why) => st.refused.push([t.id, why.say]),
      miss: () => (st.miss += 1),
      select: (a) => st.sel.push(a),
      lift: () => (st.ghost += 1),
    });
    return { state: () => JSON.parse(JSON.stringify(st)), node };
  };
  it('three drops: on the target, on a refusing target (it glides back), on nothing', () => {
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    const node = run.probe.node;
    run.drive(dragPath([100, 100], [540, 100], node));
    run.drive(dragPath([100, 100], [540, 320], node));
    run.drive(dragPath([100, 100], [300, 600], node));
    const s = run.probe.state();
    expect(s.drops).toEqual([['a', 'good', 'drag']]);
    expect(s.refused).toEqual([['bad', 'non']]);
    expect(s.miss).toBe(1);
  });
  it('tap the piece, then tap the target: dropped by the same judge', () => {
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    run.drive(tapPath([100, 100], run.probe.node));
    run.drive(tapPath([550, 100]));
    expect(run.probe.state().sel).toEqual(['a', null]);
    expect(run.probe.state().drops).toEqual([['a', 'good', 'tap']]);
  });
  it('live = replay, at another screen size too', () => {
    const path = dragPath([100.3, 100.7], [541.1, 99.2], null, 30);
    path[0].target = (dom) => dom.svg.querySelector('[data-tq-hand]');
    const r = tapeEquivalence({
      build,
      path,
      rectLive: { left: 3.3, top: 7.1, width: 937.3 },
      rectReplay: { left: 0, top: 0, width: 1200 },
    });
    expect(r.replay).toEqual(r.live);
    expect(r.live.drops).toHaveLength(1);
  });
});

describe('cut — scissors along a folded ribbon', () => {
  const rb = ribbon({ n: 27, x0: 20, y0: 380, bw: 96, bh: 44, gap: 12, perRow: 9, rowGap: 56 });
  it('the ribbon: 27 boxes in three rows, 26 seams, a seam at a row end is a fold and is cuttable', () => {
    expect(rb.boxes).toHaveLength(27);
    expect(rb.seams).toHaveLength(26);
    expect(rb.seams.filter((s) => s.fold).map((s) => s.k)).toEqual([9, 18]);
    expect(rb.boxes[9]).toEqual([20, 436, 96, 44]);
    expect(nearestSeam(rb, [20 + 7 * 108 - 6, 402])).toBe(7);
    expect(nearestSeam(rb, [20 + 9 * 108 - 6, 402])).toBe(9);
    expect(nearestSeam(rb, [500, 100])).toBeNull();
    expect(blockAt(rb, [30, 390])).toBe(0);
  });
  it('a drag along the ribbon cuts where he lets go; a tap on a seam cuts there; the same at replay', () => {
    const build = ({ hand }) => {
      const st = { cuts: [], aims: 0 };
      cut(hand, { ribbon: () => rb, onAim: () => (st.aims += 1), onCut: (k, i) => st.cuts.push([k, i.source]) });
      return { state: () => JSON.parse(JSON.stringify(st)) };
    };
    const path = [...dragPath([40, 402], [20 + 7 * 108 - 4, 404]), ...tapPath([20 + 12 * 108 - 6 - 9 * 108, 458])];
    const r = tapeEquivalence({ build, path });
    expect(r.replay).toEqual(r.live);
    expect(r.live.cuts).toEqual([
      [7, 'drag'],
      [12, 'tap'],
    ]);
  });
});

describe('stack, slots, defineBlock, link — presets of the carry', () => {
  it('stack: twins stack, the others glide back with the sentence about HIS pair', () => {
    const build = ({ hand, sc }) => {
      const a = el('g', { 'data-tq-hand': 'stack:1' });
      sc.layers.pieces.appendChild(a);
      const st = { stacked: [], no: [] };
      const pieces = [
        { id: 0, at: [200, 600], region: rect(150, 570, 100, 60) },
        { id: 1, at: [400, 600], region: rect(350, 570, 100, 60) },
        { id: 2, at: [600, 600], region: rect(550, 570, 100, 60) },
      ].map((p) => ({ ...p, ghost: () => '' }));
      stack(hand, {
        pieces: () => pieces,
        twins: (x, y) => (String(y) === '0' ? true : { say: `${x} et ${y} : pas les mêmes blocs` }),
        onStack: (x, y) => st.stacked.push([x, y]),
        refused: (x, y, why) => st.no.push(why.say),
      });
      return { state: () => st, a };
    };
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    run.drive(dragPath([400, 600], [600, 600], run.probe.a));
    run.drive(dragPath([400, 600], [200, 600], run.probe.a));
    expect(run.probe.state()).toEqual({ stacked: [['1', 0]], no: ['1 et 2 : pas les mêmes blocs'] });
  });
  it('slots: a hexagon only into a hexagon; a number only into a round slot', () => {
    expect(shapeFits('boolean', 'bool')).toBe(true);
    expect(shapeFits('boolean', 'num')).toMatchObject({ say: expect.stringContaining('nombre') });
    expect(shapeFits('reporter', 'bool')).toMatchObject({ say: expect.stringContaining('condition') });
    expect(shapeFits('stack', 'mouth')).toBe(true);
    const build = ({ hand, sc }) => {
      const h = el('g', { 'data-tq-hand': 'slot:hex' });
      sc.layers.pieces.appendChild(h);
      const st = { filled: [], no: [] };
      slots(hand, {
        piece: () => ({ at: [100, 100], ghost: () => '', shape: 'boolean' }),
        slots: () => [
          { id: 'n', region: rect(300, 80, 40, 30), shape: 'num' },
          { id: 'b', region: rect(300, 280, 44, 30), shape: 'bool' },
        ],
        onFill: (a, s) => st.filled.push(s.id),
        refused: (a, s, why) => st.no.push(why.say),
      });
      return { state: () => st, h };
    };
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    run.drive(dragPath([100, 100], [320, 95], run.probe.h));
    run.drive(dragPath([100, 100], [320, 295], run.probe.h));
    expect(run.probe.state().filled).toEqual(['b']);
    expect(run.probe.state().no[0]).toContain('nombre');
  });
  it('defineBlock: the stack under the hat, then a number pulled out onto the hat’s input', () => {
    const build = ({ hand, sc }) => {
      const s = el('g', { 'data-tq-hand': 'define:stack' });
      const n = el('g', { 'data-tq-hand': 'define:num-0' });
      sc.layers.pieces.appendChild(s);
      sc.layers.pieces.appendChild(n);
      const st = { defined: 0, inputs: [] };
      defineBlock(hand, {
        stack: () => ({ at: [200, 400], ghost: () => '' }),
        numbers: () => [{ key: 0, at: [300, 500], ghost: () => '' }],
        hat: () => rect(500, 100, 200, 60),
        input: () => rect(650, 110, 60, 40),
        onDefine: () => (st.defined += 1),
        onInput: (k) => st.inputs.push(k),
      });
      return { state: () => st, s, n };
    };
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    run.drive(dragPath([200, 400], [560, 150], run.probe.s));
    run.drive(dragPath([300, 500], [680, 130], run.probe.n));
    expect(run.probe.state()).toEqual({ defined: 1, inputs: ['0'] });
  });
  it('link: a rope from a sender tied to the receiver the world accepts', () => {
    const build = ({ hand, sc }) => {
      const s = el('g', { 'data-tq-hand': 'link:send' });
      sc.layers.pieces.appendChild(s);
      const st = { tied: [], ropes: 0 };
      link(hand, {
        from: () => ({ at: [100, 100] }),
        targets: () => [{ id: 'recv', region: rect(600, 300, 120, 50) }],
        rope: () => {
          st.ropes += 1;
          return '<path/>';
        },
        onLink: (a, t) => st.tied.push([a, t.id]),
      });
      return { state: () => st, s };
    };
    const run = stageRun({ rect: { left: 0, top: 0, width: 960 }, build });
    run.drive(dragPath([100, 100], [650, 320], run.probe.s));
    expect(run.probe.state().tied).toEqual([['send', 'recv']]);
    expect(run.probe.state().ropes).toBeGreaterThan(3);
  });
});
