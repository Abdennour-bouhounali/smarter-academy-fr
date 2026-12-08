// The scene kind `stakes` — its pure part: the grid of the meadow, the judgement of a stake, the words of a miss
// (his own numbers, never the right one), and the data the scene refuses to play.
import { describe, it, expect } from 'vitest';
import { checkStakes, fillWords, judgePlant, plantWords, pointTex, readWords, snapAxis, snapPoint } from './stakes';

const f = (x) => 10 * x * (10 - x);
const SPEC = () => ({
  kind: 'stakes',
  fn: { name: 'h', tex: '10x(10 - x)', f, calc: (x) => `10 \\times ${x} \\times (10 - ${x})` },
  x: { lo: 0, hi: 8, step: 1, unit: 'km' },
  y: { lo: 0, hi: 300, tick: 50, step: 10, unit: 'm' },
  xs: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  known: [0],
  goals: [
    { kind: 'fill', xs: [1, 5, 4], battery: 5 },
    { kind: 'plant', battery: 5 },
    { kind: 'once', pool: [2, 3, 7, 8] },
    { kind: 'read', xs: [6, 3], spare: [7], need: 2, battery: 4 },
  ],
});
const but = (change) => {
  const s = SPEC();
  change(s);
  return s;
};

describe('the kind `stakes`: the meadow', () => {
  it('a place of the meadow goes to the nearest crossing of the two grids, inside them', () => {
    const S = SPEC();
    expect(snapPoint(S, 2.6, 214)).toEqual({ x: 3, y: 210 });
    expect(snapPoint(S, -1, 999)).toEqual({ x: 0, y: 300 });
    expect(snapAxis(4.49, S.x)).toBe(4);
    expect(snapAxis(246, S.y)).toBe(250);
  });

  it('a stake is its column’s point only at its place along the ground AND at its height', () => {
    const S = SPEC();
    expect(judgePlant(S, 3, { x: 3, y: 210 })).toEqual({ ok: true, xOk: true, yOk: true });
    expect(judgePlant(S, 3, { x: 3, y: 200 })).toEqual({ ok: false, xOk: true, yOk: false });
    expect(judgePlant(S, 3, { x: 7, y: 210 })).toEqual({ ok: false, xOk: false, yOk: true });
    expect(pointTex(3, 210)).toBe('(3\\,;\\,210)');
  });
});

describe('the kind `stakes`: a miss says what HIS choice gave', () => {
  it('a number typed that is not the image: his number, the calculation, never the image', () => {
    const s = fillWords(SPEC(), 3, 200);
    expect(s).toContain('$10 \\times 3 \\times (10 - 3)$');
    expect(s).toContain('$200$');
    expect(s).not.toContain('210');
  });

  it('a stake planted elsewhere: where it stands — the column’s numbers are his own table', () => {
    const S = SPEC();
    expect(plantWords(S, 5, { x: 4, y: 250 })).toMatch(/\$4\$\skm du départ/);
    expect(plantWords(S, 5, { x: 4, y: 250 })).toContain('$x = 5$');
    const high = plantWords(S, 5, { x: 5, y: 150 });
    expect(high).toMatch(/monte à \$150\$\sm/);
    expect(high).toContain('sa colonne dit $250$');
  });

  it('a column pointed at that is not the one asked: what he reads there, never the image asked', () => {
    const s = readWords(SPEC(), 6, 4);
    expect(s).toContain('$h(4)$');
    expect(s).toContain('$h(6)$');
    expect(s).not.toContain('240');
  });
});

describe('the kind `stakes`: data the scene cannot play', () => {
  it('the lesson’s shape is playable', () => {
    expect(() => checkStakes(SPEC())).not.toThrow();
  });

  it.each([
    ['no function', (s) => delete s.fn.f],
    ['a column off the grid', (s) => s.xs.push(8.5)],
    ['an image off the pole’s marks', (s) => (s.fn.f = (x) => 10 * x * (10 - x) + 3)],
    ['a column filled twice', (s) => s.goals[0].xs.push(1)],
    ['a known column filled', (s) => (s.goals[0].xs = [0, 1])],
    ['stakes never planted', (s) => s.goals.splice(1, 3)],
    ['a planting with nothing to plant', (s) => s.goals.splice(0, 1)],
    ['a one launch on a column already written', (s) => (s.goals[2].pool = [5])],
    ['a one launch whose answer was seen', (s) => (s.goals[2].pool = [6])],
    ['a table read before it is whole', (s) => s.goals.splice(2, 1)],
    ['a reading that is not a column', (s) => (s.goals[3].xs = [9])],
    ['a battery of nine', (s) => (s.goals[0].battery = 9)],
    ['an unknown goal', (s) => s.goals.push({ kind: 'dance', battery: 2 })],
  ])('%s throws', (_, change) => {
    expect(() => checkStakes(but(change))).toThrow(/^stakes:/);
  });
});
