// « La galerie des nombres » (`number-gallery`) — its rules of « layout and gates », PURE: every place of the road is
// fixed and comes after the one before, the warm-up gives two stretches per question, the gates stand only after a
// machine, a gates puzzle has exactly one path, and the four operations are plain arithmetic.
import { describe, it, expect } from 'vitest';
import { layout, starsFor, applyOp, opTex, gateOf, frTex, frText, NOSE } from './rules';

const quiz = (n) => ({ quiz: { items: Array.from({ length: n }, () => ({})) } });
const STEPS = [quiz(3), { machine: {} }, { machine: {} }, { rounds: [] }, { machine: {} }];

/** Every x of the road, in the order Zéro meets them. */
const xsOf = (L) =>
  L.steps.flatMap((p) => [
    ...(p.quiz ? [p.quiz.from, ...p.quiz.gates] : []),
    p.wall,
    ...(p.portiques ? [p.portiques.from, ...p.portiques.banks, p.portiques.door] : []),
  ]);

describe('the road', () => {
  it('places everything once and for all, each place after the one before', () => {
    const a = layout(STEPS, { gates: true });
    expect(layout(STEPS, { gates: true })).toEqual(a);
    const xs = xsOf(a);
    xs.slice(1).forEach((x, k) => expect(x, `place ${k + 1}`).toBeGreaterThan(xs[k]));
    expect(a.end).toBeGreaterThan(xs.at(-1));
  });
  it('gives the warm-up TWO stretches per question, its portals well ahead of the start of each stretch', () => {
    const { steps } = layout(STEPS, { gates: true });
    const { from, gates } = steps[0].quiz;
    expect(gates).toHaveLength(6);
    gates.forEach((x, k) => expect(x - (k ? gates[k - 1] : from)).toBeGreaterThan(NOSE + 500));
    // the stretches are all the same length: the second try is as far as the first
    const gaps = gates.slice(1).map((x, k) => x - gates[k]);
    expect(new Set(gaps).size).toBe(1);
    expect(steps[0].wall).toBeGreaterThan(gates.at(-1));
  });
  it('sets the gates after a machine only, never after the last step, never without `gates`', () => {
    const { steps } = layout(STEPS, { gates: true });
    expect(steps[0].portiques).toBeUndefined();
    expect(steps[1].portiques).toBeDefined();
    expect(steps[2].portiques).toBeDefined();
    expect(steps[3].portiques).toBeUndefined();
    expect(steps[4].portiques).toBeUndefined(); // the last step: nothing after it
    for (const i of [1, 2]) {
      const { from, banks, door } = steps[i].portiques;
      expect(from).toBeGreaterThan(steps[i].wall);
      expect(banks[0] - from).toBeGreaterThan(NOSE + 100);
      expect(banks[1] - banks[0]).toBeGreaterThan(400);
      expect(door - banks[1]).toBeGreaterThan(400);
      expect(steps[i + 1].wall).toBeGreaterThan(door);
    }
    expect(layout(STEPS).steps.some((p) => p.portiques)).toBe(false);
  });
  it('counts stars from the misses', () => {
    expect([0, 1, 2, 3, 7].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
  });
});

describe('the four operations', () => {
  it('compute as plain arithmetic', () => {
    expect(applyOp(['times', 4], 3)).toBe(12);
    expect(applyOp(['plus', 3], 12)).toBe(15);
    expect(applyOp(['minus', 3], 31)).toBe(28);
    expect(applyOp(['div', 4], 28)).toBe(7);
    expect(applyOp(['div', 4], 34)).toBe(8.5);
    expect(applyOp(['times', 3], 0.1)).toBe(0.3);
    expect(() => applyOp(['pow', 2], 3)).toThrow();
  });
  it('write as TeX', () => {
    expect(opTex(['times', 4])).toBe('\\times 4');
    expect(opTex(['plus', 3])).toBe('+ 3');
    expect(opTex(['minus', 3])).toBe('- 3');
    expect(opTex(['div', 4])).toBe('\\div 4');
    expect(opTex(['times', 2.5])).toBe('\\times 2{,}5');
    expect(() => opTex(['mod', 2])).toThrow();
  });
  it('read numbers the French way', () => {
    expect(frTex(1250)).toBe('1\\,250');
    expect(frTex(7.75)).toBe('7{,}75');
    expect(frTex(-4)).toBe('-4');
    expect(frText(8.5)).toBe('8,5');
    expect(frText(-3)).toBe('−3');
  });
});

describe('« Les portiques »', () => {
  const PUZ = {
    start: 2,
    target: 7,
    banks: [
      [
        ['times', 3],
        ['plus', 3],
        ['times', 2],
      ],
      [
        ['plus', 1],
        ['minus', 1],
        ['times', 2],
      ],
    ],
  };
  it('finds the one path, and what every other pair of gates gives', () => {
    const g = gateOf(PUZ);
    expect(g.path).toEqual([0, 0]); // 2 × 3 = 6, then 6 + 1 = 7
  });
  it('the path is checked against plain arithmetic', () => {
    const g = gateOf(PUZ);
    const [i, j] = g.path;
    expect(applyOp(PUZ.banks[1][j], applyOp(PUZ.banks[0][i], 2))).toBe(7);
    // every pair of gates is computed, and only the path gives the target
    let hits = 0;
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++) {
        expect(g.ends[a][b]).toBe(g.outOf(a, b));
        if (g.ends[a][b] === 7) hits++;
      }
    expect(hits).toBe(1);
  });
  it('refuses a puzzle with two paths, or none', () => {
    const two = {
      start: 2,
      target: 6,
      banks: [
        PUZ.banks[0],
        [
          ['times', 1],
          ['plus', 1],
          ['minus', 1],
        ],
      ],
    };
    // 2 × 3 = 6 then × 1 = 6, and 2 + 3 = 5 then + 1 = 6: two paths
    expect(() => gateOf(two)).toThrow(/2 paths/);
    expect(() => gateOf({ ...PUZ, target: 100 })).toThrow(/0 paths/);
  });
  it('refuses what it cannot play', () => {
    for (const bad of [
      null,
      { ...PUZ, banks: [PUZ.banks[0]] },
      { ...PUZ, banks: [PUZ.banks[0], PUZ.banks[1].slice(0, 2)] },
      {
        ...PUZ,
        banks: [
          PUZ.banks[0],
          [
            ['pow', 2],
            ['plus', 1],
            ['minus', 1],
          ],
        ],
      },
      {
        ...PUZ,
        banks: [
          PUZ.banks[0],
          [
            ['plus', 0],
            ['plus', 1],
            ['minus', 1],
          ],
        ],
      },
      {
        ...PUZ,
        banks: [
          PUZ.banks[0],
          [
            ['plus', 1.5],
            ['plus', 1],
            ['minus', 1],
          ],
        ],
      },
      { ...PUZ, start: 'x' },
    ])
      expect(() => gateOf(bad), JSON.stringify(bad)).toThrow();
  });
  it('accepts the mockup’s three puzzles', () => {
    expect(
      gateOf({
        start: 5,
        target: 11,
        banks: [
          [
            ['minus', 2],
            ['times', 2],
            ['plus', 4],
          ],
          [
            ['times', 3],
            ['plus', 1],
            ['minus', 4],
          ],
        ],
      }).path,
    ).toEqual([1, 1]);
    expect(
      gateOf({
        start: 3,
        target: 10,
        banks: [
          [
            ['times', 2],
            ['plus', 5],
            ['times', 3],
          ],
          [
            ['minus', 4],
            ['plus', 2],
            ['times', 2],
          ],
        ],
      }).path,
    ).toEqual([1, 1]); // 3 + 5 = 8, then 8 + 2 = 10
  });
});
