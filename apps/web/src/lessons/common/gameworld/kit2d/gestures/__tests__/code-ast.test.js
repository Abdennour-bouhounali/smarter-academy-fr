// KIT2D GESTURES code/ — the programme as a tree (ast.js), what it does (interp.js, turtle.js), a motif repeated
// (repeat.js). PURE: every number re-computed by another way than the module's own.
import { describe, expect, it } from 'vitest';
import {
  call,
  count,
  cut,
  define,
  distinct,
  expand,
  getAt,
  insertAt,
  numbersOf,
  rebuild,
  removeAt,
  same,
  sameList,
  seamsOf,
  setArg,
  textOf,
  toInput,
  walk,
} from '../code/ast';
import { createInterp, createMachine } from '../code/interp';
import { OPS, back, merged, overlap, paintedLength, sameDrawing, seenLength, turtle } from '../code/turtle';
import { closeCount, closes, fillCount, left, turnsOf, wrapRange } from '../code/repeat';

const F = (d) => ({ op: 'forward', args: [d] });
const L = (a) => ({ op: 'turnLeft', args: [a] });
const R = (a) => ({ op: 'turnRight', args: [a] });
const DOWN = { op: 'penDown' };
const UP = { op: 'penUp' };
const I = (defs = {}, more = {}) => createInterp({ ops: OPS, defs, ...more });

describe('ast — a tree, edited without mutation', () => {
  it('same: block for block and number for number; a ref and a var by name', () => {
    expect(same(F(3.5), F(3.5))).toBe(true);
    expect(same(F(3.5), F(3.5000001))).toBe(false);
    expect(same(L(90), R(90))).toBe(false);
    expect(
      same({ op: 'repeat', args: [4], body: [F(1), L(90)] }, { op: 'repeat', args: [4], body: [F(1), L(90)] }),
    ).toBe(true);
    expect(same({ op: 'repeat', args: [4], body: [F(1)] }, { op: 'repeat', args: [4], body: [F(1), L(90)] })).toBe(
      false,
    );
    expect(same(F({ ref: 'c' }), F({ ref: 'c' }))).toBe(true);
    expect(same(F({ ref: 'c' }), F({ var: 'c' }))).toBe(false);
    expect(same(call('case', [0.6]), call('case', [0.6]))).toBe(true);
    expect(same(call('case', [0.6]), call('carré', [0.6]))).toBe(false);
  });

  it('paths: get, insert, remove, set an arg — the original stays', () => {
    const s = [DOWN, { op: 'repeat', args: [4], body: [F(0.6), R(90)] }, UP];
    expect(getAt(s, [1, 'body', 0])).toEqual(F(0.6));
    const t = insertAt(s, { list: [1, 'body'], index: 2 }, L(10));
    expect(getAt(t, [1, 'body', 2])).toEqual(L(10));
    expect(s[1].body).toHaveLength(2);
    const { list, block } = removeAt(t, [0]);
    expect(block).toEqual(DOWN);
    expect(list).toHaveLength(2);
    const u = setArg(s, [1, 'body', 0], 0, 0.7);
    expect(getAt(u, [1, 'body', 0]).args[0]).toBe(0.7);
    expect(getAt(s, [1, 'body', 0]).args[0]).toBe(0.6);
    expect(count(s)).toBe(5);
    const seen = [];
    walk(s, (b, p) => seen.push(p.join('.')));
    expect(seen).toEqual(['0', '1', '1.body.0', '1.body.1', '2']);
  });

  it('cut / seamsOf / distinct / rebuild: a ribbon in pieces, its twins stacked, rebuilt whole', () => {
    const zone = [DOWN, F(2), L(90), F(1), UP];
    const hop = [F(3)];
    const ribbon = [...zone, ...hop, ...zone, ...hop, ...zone];
    const pieces = cut(ribbon, [5, 6, 11, 12]);
    expect(pieces.map((p) => p.length)).toEqual([5, 1, 5, 1, 5]);
    expect(seamsOf(pieces)).toEqual([5, 6, 11, 12]);
    const { cards, calls } = distinct(pieces);
    expect(cards).toHaveLength(2);
    expect(calls).toEqual([0, 1, 0, 1, 0]);
    expect(sameList(rebuild(cards, calls), ribbon)).toBe(true);
    // seams out of range or repeated are ignored
    expect(cut(ribbon, [0, 17, 5, 5]).map((p) => p.length)).toEqual([5, 12]);
  });

  it('define, toInput, expand: a block made, a number pulled out as an input, the calls inlined', () => {
    const body = [DOWN, { op: 'repeat', args: [4], body: [F(0.6), R(90)] }, UP];
    const d0 = define(body, 'case');
    expect(numbersOf(d0.body).map((n) => n.value)).toEqual([4, 0.6, 90]);
    const { def, value } = toInput(d0, [1, 'body', 0], 0, 'côté');
    expect(value).toBe(0.6);
    expect(def.params).toEqual(['côté']);
    expect(getAt(def.body, [1, 'body', 0]).args[0]).toEqual({ ref: 'côté' });
    const flat = expand([call('case', [1.3])], { case: def });
    expect(sameList(flat, [DOWN, { op: 'repeat', args: [4], body: [F(1.3), R(90)] }, UP])).toBe(true);
    expect(expand([call('autre', [1])], { case: def })[0].op).toBe('call');
  });

  it('textOf: French Scratch words, a comma, « ☐ » for an empty slot, a call with its inputs', () => {
    expect(textOf(F(3.5))).toBe('avancer de 3,5');
    expect(textOf(L(90))).toBe('tourner à gauche de 90°');
    expect(textOf({ op: 'repeat', args: [null], body: [] })).toBe('répéter ☐ fois');
    expect(textOf(call('carré', [1.5]))).toBe('carré (1,5)');
    expect(textOf(DOWN, undefined, { short: true })).toBe('stylo baissé');
    expect(textOf({ op: 'until', args: [{ op: '>', args: [{ var: 'n' }, 3] }], body: [] })).toBe(
      'répéter jusqu’à (n > 3)',
    );
  });
});

describe('interp + turtle — what a programme paints, step by step', () => {
  it('a square: four turns, back home, 4 × side painted; one step per block, a control step per turn', () => {
    const sq = [DOWN, { op: 'repeat', args: [4], body: [F(0.6), R(90)] }, UP];
    const t = I().trace(sq, turtle());
    expect(t.error).toBeNull();
    expect(t.state.painted).toBeCloseTo(4 * 0.6, 12);
    expect(back(t.state, turtle())).toBe(true);
    expect(t.steps).toHaveLength(1 + 4 * 3 + 1); // penDown, 4 × (turn, forward, right), penUp
    expect(t.steps.filter((s) => s.control)).toHaveLength(4);
    expect(t.steps[2].loops[0]).toMatchObject({ path: [1], i: 1, n: 4 });
    expect(t.steps[2].path).toEqual([1, 'body', 0]);
  });

  it('heading 0 = east, counter-clockwise positive; exact on the multiples of 30°', () => {
    const s = I().run([DOWN, F(1), L(90), F(1), L(120), F(2)], turtle());
    expect(s.x).toBeCloseTo(1 - Math.sqrt(3), 8); // (1 ; 1) then 2 at 210°: cos 210° = −√3/2, sin 210° = −1/2
    expect(s.y).toBe(0);
    expect(s.h).toBe(210);
    // an equilateral tooth (turns of 120°) closes; turns of 60° leave it open (another way: the triangle's vertices)
    const tooth = (a) => I().run([DOWN, { op: 'repeat', args: [3], body: [F(1), L(a)] }], turtle());
    expect(back(tooth(120), turtle())).toBe(true);
    const half = tooth(60);
    expect(half.x).toBeCloseTo(1 + 0.5 - 0.5, 8); // 1, then 1 at 60°, then 1 at 120°
    expect(half.y).toBeCloseTo(Math.sqrt(3), 8);
    expect(Math.hypot(half.x, half.y)).toBeCloseTo(2, 8); // three sides of a regular hexagon: 2 × side apart
  });

  it('a custom block with an input: the call chooses the value each time; an empty input stops with a sentence', () => {
    const d = {
      carré: {
        name: 'carré',
        params: ['côté'],
        body: [DOWN, { op: 'repeat', args: [4], body: [F({ ref: 'côté' }), L(90)] }, UP],
      },
    };
    const t = I(d).trace([call('carré', [0.7]), call('carré', [1.3]), call('carré', [1.9])], turtle());
    expect(t.state.painted).toBeCloseTo(4 * (0.7 + 1.3 + 1.9), 12);
    const callStep = t.steps.find((s) => s.call === 'carré');
    expect(callStep.inputs).toEqual({ côté: 0.7 });
    const inner = t.steps.find((s) => s.frames.length === 2 && s.block.op === 'forward');
    expect(inner.path).toEqual([0]);
    expect(inner.frames[1]).toEqual({ script: 'carré', path: [1, 'body', 0] });
    const e = I(d).trace([call('carré', [null])], turtle());
    expect(e.error).toMatch(/vide|valeur/);
    expect(I().trace([call('inconnu', [])], turtle()).error).toMatch(/pas défini/);
  });

  it('until is tested BEFORE each turn; forever is stopped; variables, operators, random from rand', () => {
    const prog = [
      { op: 'set', args: ['n', 0] },
      { op: 'until', args: [{ op: '>', args: [{ var: 'n' }, 2] }], body: [{ op: 'change', args: ['n', 1] }] },
    ];
    const t = I().trace(prog, {});
    expect(t.state.vars.n).toBe(3);
    expect(t.steps.filter((s) => s.control).map((s) => s.test)).toEqual([false, false, false, true]);
    const never = I({}, { maxTurns: 20 }).trace([{ op: 'forever', body: [{ op: 'change', args: ['n', 1] }] }], {});
    expect(never.stopped).toBe('maxTurns');
    const score = I().run(
      [
        { op: 'set', args: ['score', 35] },
        { op: 'repeat', args: [2], body: [{ op: 'change', args: ['score', 12] }] },
      ],
      {},
    );
    expect(score.vars.score).toBe(35 + 12 + 12);
    let k = 0;
    const seq = [0, 0.999, 0.5];
    const r = createInterp({ rand: () => seq[k++] }).trace(
      [1, 2, 3].map(() => ({ op: 'change', args: ['s', { op: 'random', args: [1, 5] }] })),
      {},
    );
    expect(r.state.vars.s).toBe(1 + 5 + 3);
    const ie = I().run(
      [
        {
          op: 'ifElse',
          args: [{ op: '<', args: [2, 1] }],
          body: [{ op: 'set', args: ['a', 1] }],
          else: [{ op: 'set', args: ['a', 2] }],
        },
      ],
      {},
    );
    expect(ie.vars.a).toBe(2);
  });

  it('createMachine: scripts run one block a tick each, messages start receivers, waits hold, keys start hats', () => {
    const ops = { say: (st, [t], info) => ({ ...st, said: [...(st.said ?? []), `${info.sprite}:${t}`] }) };
    const scripts = [
      {
        id: 'a',
        sprite: 'A',
        blocks: [
          { op: 'whenFlag' },
          { op: 'say', args: ['1'] },
          { op: 'broadcast', args: ['go'] },
          { op: 'say', args: ['2'] },
        ],
      },
      {
        id: 'b',
        sprite: 'B',
        blocks: [
          { op: 'whenReceive', args: ['go'] },
          { op: 'wait', args: [0.1] },
          { op: 'say', args: ['3'] },
        ],
      },
      {
        id: 'c',
        sprite: 'C',
        blocks: [
          { op: 'whenKey', args: ['espace'] },
          { op: 'say', args: ['k'] },
        ],
      },
    ];
    const m = createMachine(scripts, {}, { ops, fps: 30 });
    m.start();
    m.ticks(3);
    expect(m.state().said).toEqual(['A:1', 'A:2']);
    m.press('espace');
    m.ticks(6);
    expect(m.state().said).toEqual(['A:1', 'A:2', 'C:k', 'B:3']);
    expect(m.done()).toBe(true);
    expect(m.log.map((s) => `${s.script}${s.tick}`)).toEqual(['a1', 'a2', 'a3', 'b3', 'c4', 'b6']);
    expect(m.log[0].path).toEqual([1]);
  });
});

describe('turtle — what is seen painted', () => {
  const seg = (a, b) => ({ a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  it('merged / sameDrawing / overlap: a rectangle painted the other way round is the same drawing, not a swapped one', () => {
    const rect = (w, h, cw) =>
      I().run(
        cw
          ? [DOWN, L(90), F(h), R(90), F(w), R(90), F(h), R(90), F(w)]
          : [DOWN, F(w), L(90), F(h), L(90), F(w), L(90), F(h)],
        turtle(),
      ).segs;
    expect(sameDrawing(rect(3.5, 5.5, false), rect(3.5, 5.5, true))).toBe(true);
    expect(sameDrawing(rect(3.5, 5.5, false), rect(5.5, 3.5, false))).toBe(false);
    expect(merged([seg([0, 0], [1, 0]), seg([1, 0], [3, 0]), seg([2, 0], [0.5, 0])])).toHaveLength(1);
    expect(seenLength([seg([0, 0], [1, 0]), seg([1, 0], [3, 0]), seg([2, 0], [0.5, 0])])).toBeCloseTo(3, 12);
    expect(paintedLength([seg([0, 0], [1, 0]), seg([1, 0], [3, 0])])).toBeCloseTo(3, 12);
    expect(overlap([seg([0, 0], [2, 0])], [seg([1, 0], [5, 0]), seg([0, 1], [2, 1])])).toBeCloseTo(1, 12);
  });
});

describe('repeat — a motif in a loop', () => {
  it('wrapRange, turnsOf, left: the mouth around two blocks, its count ticking down', () => {
    const s = wrapRange([F(1), L(90), UP], 0, 1, 'repeat', [3]);
    expect(s).toHaveLength(2);
    expect(s[0].body).toHaveLength(2);
    const t = I().trace(s, turtle());
    const turns = turnsOf(t.steps, [0]);
    expect(turns.map((x) => x.i)).toEqual([1, 2, 3]);
    expect(left(t.steps[turns[1].k + 1], [0])).toBe(2);
    expect(left(t.steps.at(-1), [0])).toBeNull();
  });
  it('fillCount / closeCount / closes, against hand-made multiplications', () => {
    for (const [L0, a, n] of [
      [5.95, 0.85, 7],
      [7.65, 0.85, 9],
      [9.1, 0.7, 13],
      [4.55, 0.65, 7],
    ]) {
      const f = fillCount(L0, a);
      expect(f.n).toBe(n);
      expect(f.exact).toBe(true);
      expect(Math.abs(n * a - L0)).toBeLessThan(1e-9);
    }
    expect(fillCount(5.95, 0.5)).toMatchObject({ n: 11, exact: false });
    expect(closeCount(60)).toEqual({ n: 6, exact: true });
    expect(closeCount(50).exact).toBe(false);
    expect(closes(6, 60)).toBe(true);
    expect(closes(6, 50)).toBe(false);
    expect(closes(8, 45)).toBe(true);
    expect(closes(10, 36)).toBe(true);
  });
});
